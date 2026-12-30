import { afterEach, describe, expect, it, vi } from 'vitest';
import { runTriageAgentTurn } from '../src/lib/ai/agentLoop';
import { buildAnthropicMessages } from '../src/lib/ai/providers/anthropic';
import { buildGeminiRequestBody } from '../src/lib/ai/providers/gemini';
import { formatLocalConversationHistory } from '../src/lib/ai/providers/localToolEnvelope';
import { buildOpenAiMessages } from '../src/lib/ai/providers/openai';
import type { ProviderAdapter, ProviderTurnRequest } from '../src/lib/types/ai';
import {
  compactAttachmentsForStorage,
  createPastedTextAttachment,
  formatAttachmentsForAgent,
  joinPdfTextItems,
  processPdfFile,
  processTextFile,
  processUploadedFile,
  setPdfExtractorForTests,
  shouldConvertPasteToAttachment
} from '../src/lib/utils/attachments';
import { parseClinicalDocumentText } from '../src/lib/utils/documentParser';

const SAMPLE_LAB_PASTE = `AFTER-VISIT SUMMARY & LAB RESULTS
Patient: Adult
Vitals: BP 148/92, HR 102 bpm, Temp 101.4 F, RR 20/min, SpO2 97%
Allergies: Penicillin, Sulfa drugs
Current Medications: Lisinopril 10 mg daily, Metformin 500 mg BID

Comprehensive Metabolic Panel & CBC:
Glucose: 248 mg/dL (HIGH)
HbA1c: 8.4% (HIGH)
WBC: 14.2 K/uL (HIGH)
Hemoglobin: 13.8 g/dL
Creatinine: 1.1 mg/dL
Potassium: 4.3 mEq/L
CRP: 24 mg/L (HIGH)
`;

describe('Client-Side Clinical Document Parser & Large-Paste Handling', () => {
  afterEach(() => {
    setPdfExtractorForTests(null);
  });

  it('extracts vitals, abnormal lab flags, allergies, and medications deterministically', () => {
    const ext = parseClinicalDocumentText(SAMPLE_LAB_PASTE);
    expect(ext.detectedVitals.sbp).toBe(148);
    expect(ext.detectedVitals.dbp).toBe(92);
    expect(ext.detectedVitals.hr).toBe(102);
    expect(ext.detectedVitals.tempF).toBe(101.4);
    expect(ext.detectedVitals.spo2).toBe(97);

    expect(ext.labFindings.some((l) => l.name === 'Glucose' && l.value === '248' && l.flag === 'high')).toBe(true);
    expect(ext.labFindings.some((l) => l.name === 'WBC' && l.value === '14.2' && l.flag === 'high')).toBe(true);
    expect(ext.mentionedAllergies).toContain('Penicillin');
    expect(ext.mentionedMedications.some((m) => m.includes('Lisinopril'))).toBe(true);
    expect(ext.summaryLines.length).toBeGreaterThanOrEqual(3);
  });

  it('converts large pasted text (>= 800 chars or >= 12 lines) into structured attachments', () => {
    expect(shouldConvertPasteToAttachment('My throat hurts today.')).toBe(false);
    expect(shouldConvertPasteToAttachment(SAMPLE_LAB_PASTE)).toBe(true);
    expect(shouldConvertPasteToAttachment('x'.repeat(850))).toBe(true);

    const att = createPastedTextAttachment(SAMPLE_LAB_PASTE);
    expect(att.kind).toBe('pasted_text');
    expect(att.name).toBe('Pasted Lab Results');
    expect(att.clinicalExtract?.labFindings.length).toBeGreaterThanOrEqual(5);
  });

  it('parses text-based PDFs and handles scanned-image PDF fallback cleanly', async () => {
    setPdfExtractorForTests(async () => ({
      text: '--- Page 1 ---\nDischarge Summary\nBP 126/78, SpO2 98%\nGlucose: 112 mg/dL',
      pageCount: 2
    }));

    const pdfFile = new File([new Uint8Array([37, 80, 68, 70])], 'discharge-summary.pdf', {
      type: 'application/pdf'
    });
    const parsed = await processPdfFile(pdfFile);
    expect(parsed.kind).toBe('pdf');
    expect(parsed.pageCount).toBe(2);
    expect(parsed.extractedText).toContain('Discharge Summary');
    expect(parsed.clinicalExtract?.detectedVitals.sbp).toBe(126);

    // Scanned PDF fallback (no selectable text -> rendered page image)
    setPdfExtractorForTests(async () => ({
      text: '',
      pageCount: 1,
      scannedPageImages: ['data:image/jpeg;base64,ZmFrZV9zY2Fu']
    }));

    const scanned = await processPdfFile(pdfFile);
    expect(scanned.extractedText).toBeUndefined();
    expect(scanned.scannedPageImages).toHaveLength(1);
    const formatted = formatAttachmentsForAgent([scanned], false);
    expect(formatted.images).toHaveLength(1);
    expect(formatted.images[0].base64Data).toBe('ZmFrZV9zY2Fu');
  });

  it('processes plain text files and rejects unsupported binary extensions', async () => {
    const txt = new File(['BP: 118/76\nAllergies: Latex'], 'notes.txt', { type: 'text/plain' });
    const att = await processTextFile(txt);
    expect(att.kind).toBe('text_file');
    expect(att.clinicalExtract?.mentionedAllergies).toContain('Latex');

    const bad = new File(['binary'], 'archive.zip', { type: 'application/zip' });
    await expect(processUploadedFile(bad)).rejects.toThrow(/Unsupported file/i);
  });

  it('extracts selectable clinical text from a real binary PDF using pdfjs-dist directly', async () => {
    // Build a genuine valid PDF-1.4 binary in memory and parse with real pdfjs-dist
    const pdfLines = [
      'TriageKit Lab Panel',
      'Vitals: BP 146/90, HR 98 bpm, Temp 100.8 F, SpO2 97%',
      'Allergies: Penicillin',
      'Glucose: 235 mg/dL (HIGH)'
    ];
    const streamCmds = ['BT', '/F1 12 Tf', '50 740 Td', '18 TL'];
    pdfLines.forEach((line, i) => {
      const esc = line.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
      streamCmds.push(i === 0 ? `(${esc}) Tj` : `T* (${esc}) Tj`);
    });
    streamCmds.push('ET');
    const stream = streamCmds.join('\n');
    const objs = [
      '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
      '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
      '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>\nendobj\n',
      '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
      `5 0 obj\n<< /Length ${stream.length} >>\nstream\n${stream}\nendstream\nendobj\n`
    ];
    let pdfStr = '%PDF-1.4\n';
    const offsets: number[] = [];
    for (const o of objs) {
      offsets.push(pdfStr.length);
      pdfStr += o;
    }
    const xrefPos = pdfStr.length;
    pdfStr += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
    for (const off of offsets) {
      pdfStr += `${String(off).padStart(10, '0')} 00000 n \n`;
    }
    pdfStr += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`;

    const pdfBytes = new TextEncoder().encode(pdfStr);
    const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
    const doc = await pdfjs.getDocument({ data: pdfBytes, useWorkerFetch: false }).promise;
    expect(doc.numPages).toBe(1);
    const page = await doc.getPage(1);
    const content = await page.getTextContent();
    const extracted = joinPdfTextItems(content.items as ReadonlyArray<Record<string, unknown>>);
    await doc.cleanup();

    const parsed = parseClinicalDocumentText(extracted);
    expect(extracted).toContain('\n');
    expect(parsed.detectedVitals.sbp).toBe(146);
    expect(parsed.detectedVitals.spo2).toBe(97);
    expect(parsed.labFindings.some((l) => l.name === 'Glucose' && l.flag === 'high')).toBe(true);
    expect(parsed.mentionedAllergies).toContain('Penicillin');
  });

  it('compacts oversized images for safe localStorage persistence', () => {
    const huge = compactAttachmentsForStorage([
      {
        id: 'att_1',
        kind: 'image',
        name: 'big.jpg',
        mimeType: 'image/jpeg',
        sizeBytes: 900000,
        imageDataUrl: `data:image/jpeg;base64,${'A'.repeat(400000)}`
      }
    ]);
    expect(huge?.[0].previewOnly).toBe(true);
    expect(huge?.[0].imageDataUrl).toBeUndefined();
  });
});

describe('Multimodal Wire Formats & Safety Screening Over Attachments', () => {
  it('formats multimodal image attachments accurately for Gemini, OpenAI/OpenRouter, Anthropic & Local Models', () => {
    const sampleMsg = {
      role: 'user' as const,
      content: 'Can you look at this skin rash photo?',
      images: [{ mimeType: 'image/jpeg', base64Data: 'QUJDRA==', name: 'rash.jpg' }]
    };

    // Gemini v1/interactions
    const gemBody = buildGeminiRequestBody({
      model: 'gemini-4-hydrogen',
      systemPrompt: 'sys',
      messages: [sampleMsg],
      tools: [],
      compactMode: false
    } as ProviderTurnRequest);
    const gemInput = gemBody.input as Array<{ content: Array<Record<string, unknown>> }>;
    expect(gemInput[0].content).toContainEqual({
      type: 'image',
      mime_type: 'image/jpeg',
      data: 'QUJDRA=='
    });

    // OpenAI & OpenRouter
    const oaiMsgs = buildOpenAiMessages('sys', [sampleMsg]) as Array<{
      role: string;
      content: unknown;
    }>;
    const oaiContent = oaiMsgs[1].content as Array<Record<string, unknown>>;
    expect(oaiContent).toContainEqual({
      type: 'image_url',
      image_url: { url: 'data:image/jpeg;base64,QUJDRA==' }
    });

    // Anthropic Messages API
    const antMsgs = buildAnthropicMessages([sampleMsg]) as Array<{
      role: string;
      content: Array<Record<string, unknown>>;
    }>;
    expect(antMsgs[0].content[0]).toEqual({
      type: 'image',
      source: { type: 'base64', media_type: 'image/jpeg', data: 'QUJDRA==' }
    });

    // Local text-only model honesty note
    const localHist = formatLocalConversationHistory([sampleMsg]);
    expect(localHist).toContain('cannot see visually');
  });

  it('runs deterministic red-flag pre-screener & Layer 1 safety over uploaded PDF/pasted text', async () => {
    const criticalLabAtt = createPastedTextAttachment(
      'ED Report:\nVitals: SpO2 87%, HR 132 bpm, BP 88/54\nPatient reports severe shortness of breath.'
    );
    const mockAdapter: ProviderAdapter = {
      id: 'gemini',
      async runTurn(_req, callbacks) {
        callbacks.onTextDelta?.('Please call 911 immediately for SpO2 87% and low BP.');
        return { text: 'Please call 911 immediately for SpO2 87% and low BP.', toolCalls: [] };
      }
    };

    const res = await runTriageAgentTurn({
      userText: 'Can you explain my lab/vital sheet?',
      attachments: [criticalLabAtt],
      priorMessages: [],
      providerId: 'gemini',
      model: 'gemini-4-hydrogen',
      includeProfile: false,
      profile: null,
      serializeProfile: () => ({}),
      adapterOverride: mockAdapter
    });

    expect(res.preScreenAlerts.some((a) => a.ruleId === 'vital-spo2-critical')).toBe(true);
    expect(res.preScreenAlerts.some((a) => a.ruleId === 'vital-hypotension')).toBe(true);

    // Layer 1 self-harm inside pasted text still blocks BEFORE calling AI
    const spyAdapter: ProviderAdapter = { id: 'gemini', runTurn: vi.fn() };
    const harmAtt = createPastedTextAttachment(
      'Journal entry:\nI do not want to live anymore and I am planning to kill myself tonight.\n' +
        'x'.repeat(800)
    );
    const blocked = await runTriageAgentTurn({
      userText: 'Read my note',
      attachments: [harmAtt],
      priorMessages: [],
      providerId: 'gemini',
      model: 'gemini-4-hydrogen',
      includeProfile: false,
      profile: null,
      serializeProfile: () => ({}),
      adapterOverride: spyAdapter
    });
    expect(blocked.blockedBySafety?.blocked).toBe(true);
    expect(spyAdapter.runTurn).not.toHaveBeenCalled();
  });

  it('preserves critical back-page labs & discharge meds in long multi-page reports (anti-truncation)', () => {
    const middlePadding = Array.from({ length: 400 }, (_, i) => `Page note ${i + 1}: routine nursing flowsheet check stable.`).join('\n');
    const longDischarge = [
      'HOSPITAL DISCHARGE SUMMARY',
      'Patient admitted for dehydration and monitoring.',
      middlePadding,
      '--- Page 38 ---',
      'Discharge Medications: Metformin 500 mg, Lisinopril 10 mg, Atorvastatin 20 mg, Omeprazole 20 mg, Metoprolol 50 mg, Furosemide 20 mg, Apixaban (Eliquis) 5 mg BID',
      'Allergies: Penicillin, Sulfa, Latex',
      'Potassium: 6.4 mEq/L (CRITICAL)',
      'Glucose: 118 mg/dL'
    ].join('\n');

    const att = createPastedTextAttachment(longDischarge, '40-Page Discharge Summary');
    // Critical Potassium MUST be sorted first and Eliquis (#7 med) MUST NOT be sliced off
    expect(att.clinicalExtract?.labFindings[0]?.name).toBe('Potassium');
    expect(att.clinicalExtract?.labFindings[0]?.flag).toBe('critical');
    expect(att.clinicalExtract?.mentionedMedications.some((m) => m.includes('Eliquis'))).toBe(true);

    // Even in compact mode (head+tail budget), critical Potassium & Eliquis survive!
    const compactOut = formatAttachmentsForAgent([att], true);
    expect(compactOut.promptBlock).toContain('Potassium 6.4 mEq/L [CRITICAL]');
    expect(compactOut.promptBlock).toContain('Eliquis');

    // Cloud mode preserves the entire 25K+ char document without truncating at all
    const cloudOut = formatAttachmentsForAgent([att], false);
    expect(cloudOut.promptBlock).toContain('--- Page 38 ---');
    expect(cloudOut.promptBlock).not.toContain('omitted for local context budget');
  });
});
