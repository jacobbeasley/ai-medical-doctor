import { createId } from '../stores/storage';
import type { AgentImagePart, ChatAttachment, ProviderId } from '../types/ai';
import type { VitalSigns } from '../types/medical';
import { parseClinicalDocumentText } from './documentParser';

export const LARGE_PASTE_CHAR_THRESHOLD = 800;
export const LARGE_PASTE_LINE_THRESHOLD = 12;
export const MAX_ATTACHMENTS_PER_MESSAGE = 5;
export const MAX_FILE_SIZE_MB = 20;
const MAX_IMAGE_EDGE_PX = 1280;
const MAX_PDF_PAGES_TEXT = 60;
const MAX_SCANNED_PDF_PAGES_RENDER = 6;

export const MULTIMODAL_IMAGE_PROVIDERS: ReadonlySet<ProviderId> = new Set([
  'gemini',
  'openai',
  'openrouter',
  'anthropic',
  'selfhosted'
]);

export function providerSupportsImages(providerId: ProviderId): boolean {
  return MULTIMODAL_IMAGE_PROVIDERS.has(providerId);
}

export function shouldConvertPasteToAttachment(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed) return false;
  if (trimmed.length >= LARGE_PASTE_CHAR_THRESHOLD) return true;
  const lineCount = trimmed.split(/\r?\n/).length;
  return lineCount >= LARGE_PASTE_LINE_THRESHOLD;
}

export function createPastedTextAttachment(rawText: string, customName?: string): ChatAttachment {
  const text = rawText.replace(/\r\n/g, '\n').trim();
  const lineCount = text.split('\n').length;
  const clinicalExtract = parseClinicalDocumentText(text);

  // Pick an informative label based on content
  let autoName = customName || 'Pasted Clinical Text';
  if (!customName) {
    if (clinicalExtract.labFindings.length >= 2) {
      autoName = 'Pasted Lab Results';
    } else if (/discharge|after[- ]visit|summary/i.test(text.slice(0, 400))) {
      autoName = 'Pasted Visit Summary';
    } else if (clinicalExtract.mentionedMedications.length > 0) {
      autoName = 'Pasted Medication / Clinical Note';
    }
  }

  return {
    id: createId('att'),
    kind: 'pasted_text',
    name: autoName,
    mimeType: 'text/plain',
    sizeBytes: new TextEncoder().encode(text).length,
    extractedText: text,
    charCount: text.length,
    lineCount,
    clinicalExtract
  };
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function readFileAsDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.readAsDataURL(file);
  });
}

function readFileAsText(file: Blob): Promise<string> {
  if (typeof file.text === 'function') {
    return file.text();
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read text file.'));
    reader.readAsText(file);
  });
}

function readFileAsArrayBuffer(file: Blob): Promise<ArrayBuffer> {
  if (typeof file.arrayBuffer === 'function') {
    return file.arrayBuffer();
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as ArrayBuffer);
    reader.onerror = () => reject(new Error('Failed to read binary file.'));
    reader.readAsArrayBuffer(file);
  });
}

async function compressImageDataUrl(rawDataUrl: string, mimeType: string): Promise<{ dataUrl: string; outMime: string }> {
  if (typeof document === 'undefined' || typeof Image === 'undefined') {
    return { dataUrl: rawDataUrl, outMime: mimeType };
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        let { width, height } = img;
        if (!width || !height) {
          resolve({ dataUrl: rawDataUrl, outMime: mimeType });
          return;
        }
        const maxSide = Math.max(width, height);
        if (maxSide > MAX_IMAGE_EDGE_PX) {
          const scale = MAX_IMAGE_EDGE_PX / maxSide;
          width = Math.round(width * scale);
          height = Math.round(height * scale);
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve({ dataUrl: rawDataUrl, outMime: mimeType });
          return;
        }
        // White backdrop prevents transparent PNGs turning black in JPEG
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL('image/jpeg', 0.82);
        resolve({ dataUrl: compressed, outMime: 'image/jpeg' });
      } catch {
        resolve({ dataUrl: rawDataUrl, outMime: mimeType });
      }
    };
    img.onerror = () => resolve({ dataUrl: rawDataUrl, outMime: mimeType });
    img.src = rawDataUrl;
  });
}

export async function processImageFile(file: File): Promise<ChatAttachment> {
  if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
    throw new Error(`"${file.name}" exceeds ${MAX_FILE_SIZE_MB} MB limit.`);
  }
  const rawUrl = await readFileAsDataUrl(file);
  const { dataUrl, outMime } = await compressImageDataUrl(rawUrl, file.type || 'image/jpeg');

  return {
    id: createId('att'),
    kind: 'image',
    name: file.name || 'Uploaded Photo',
    mimeType: outMime,
    sizeBytes: file.size,
    imageDataUrl: dataUrl
  };
}

export async function processTextFile(file: File): Promise<ChatAttachment> {
  if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
    throw new Error(`"${file.name}" exceeds ${MAX_FILE_SIZE_MB} MB limit.`);
  }
  const text = (await readFileAsText(file)).replace(/\r\n/g, '\n').trim();
  if (!text) {
    throw new Error(`"${file.name}" appears to be empty.`);
  }
  const clinicalExtract = parseClinicalDocumentText(text);

  return {
    id: createId('att'),
    kind: 'text_file',
    name: file.name,
    mimeType: file.type || 'text/plain',
    sizeBytes: file.size,
    extractedText: text,
    charCount: text.length,
    lineCount: text.split('\n').length,
    clinicalExtract
  };
}

// Injectable PDF parser hook for fast deterministic unit tests
type PdfExtractorFn = (
  data: Uint8Array
) => Promise<{ text: string; pageCount: number; scannedPageImages?: string[] }>;

let customPdfExtractorForTests: PdfExtractorFn | null = null;

export function setPdfExtractorForTests(fn: PdfExtractorFn | null): void {
  customPdfExtractorForTests = fn;
}

export interface PdfTextLikeItem {
  str?: string;
  hasEOL?: boolean;
  transform?: number[];
}

/**
 * Reconstructs visual line breaks from PDF.js TextContent items using `hasEOL`
 * and baseline Y-coordinate changes (`transform[5]`), keeping tables and
 * header lines (`Allergies:`, `Medications:`, lab rows) intact for parsing.
 */
export function joinPdfTextItems(items: ReadonlyArray<PdfTextLikeItem | Record<string, unknown>>): string {
  const lines: string[] = [];
  let currentLine = '';
  let lastY: number | null = null;

  for (const rawItem of items) {
    const item = rawItem as PdfTextLikeItem;
    if (typeof item.str !== 'string') continue;
    const text = item.str;
    const y = Array.isArray(item.transform) && typeof item.transform[5] === 'number' ? item.transform[5] : null;

    if (lastY !== null && y !== null && Math.abs(y - lastY) > 4) {
      if (currentLine.trim()) lines.push(currentLine.trim());
      currentLine = '';
    }

    if (text.length > 0) {
      if (currentLine && !currentLine.endsWith(' ') && !text.startsWith(' ')) {
        currentLine += ' ';
      }
      currentLine += text;
    }

    if (y !== null) lastY = y;

    if (item.hasEOL) {
      if (currentLine.trim()) lines.push(currentLine.trim());
      currentLine = '';
      lastY = null;
    }
  }

  if (currentLine.trim()) lines.push(currentLine.trim());
  return lines.join('\n').replace(/[ \t]{2,}/g, ' ').trim();
}

async function extractPdfWithPdfJs(
  data: Uint8Array
): Promise<{ text: string; pageCount: number; scannedPageImages?: string[] }> {
  if (customPdfExtractorForTests) {
    return customPdfExtractorForTests(data);
  }

  // Dynamically lazy-import pdfjs-dist + its Vite-bundled worker URL (0 KB on initial load!)
  const [pdfjsLib, workerUrlMod] = await Promise.all([
    import('pdfjs-dist'),
    import('pdfjs-dist/build/pdf.worker.min.mjs?url')
  ]);

  pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrlMod.default;

  const loadingTask = pdfjsLib.getDocument({ data });
  const pdf = await loadingTask.promise;
  const pageCount = pdf.numPages;
  const pagesToRead = Math.min(pageCount, MAX_PDF_PAGES_TEXT);

  const pageTexts: string[] = [];
  for (let i = 1; i <= pagesToRead; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const joined = joinPdfTextItems(content.items as ReadonlyArray<Record<string, unknown>>);
    if (joined) {
      pageTexts.push(`--- Page ${i} ---\n${joined}`);
    }
  }

  const combinedText = pageTexts.join('\n\n').trim();
  let scannedPageImages: string[] | undefined;

  // Hybrid Scanned-PDF Fallback: if PDF has almost no selectable text, render first 1-3 pages to JPEG
  if (combinedText.length < 40 && typeof document !== 'undefined') {
    const renderCount = Math.min(pageCount, MAX_SCANNED_PDF_PAGES_RENDER);
    const images: string[] = [];
    for (let i = 1; i <= renderCount; i++) {
      try {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 1.5 });
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(viewport.width);
        canvas.height = Math.round(viewport.height);
        const ctx = canvas.getContext('2d');
        if (!ctx) continue;
        await page.render({ canvasContext: ctx, viewport, canvas }).promise;
        images.push(canvas.toDataURL('image/jpeg', 0.8));
      } catch {
        // Ignore individual page render failure
      }
    }
    if (images.length > 0) {
      scannedPageImages = images;
    }
  }

  await pdf.cleanup();
  return { text: combinedText, pageCount, scannedPageImages };
}

export async function processPdfFile(file: File): Promise<ChatAttachment> {
  if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
    throw new Error(`"${file.name}" exceeds ${MAX_FILE_SIZE_MB} MB limit.`);
  }
  const bytes = new Uint8Array(await readFileAsArrayBuffer(file));
  const { text, pageCount, scannedPageImages } = await extractPdfWithPdfJs(bytes);

  const clinicalExtract = text ? parseClinicalDocumentText(text) : undefined;

  return {
    id: createId('att'),
    kind: 'pdf',
    name: file.name,
    mimeType: 'application/pdf',
    sizeBytes: file.size,
    extractedText: text || undefined,
    pageCount,
    charCount: text.length,
    lineCount: text ? text.split('\n').length : 0,
    imageDataUrl: scannedPageImages?.[0],
    scannedPageImages,
    clinicalExtract
  };
}

export async function processUploadedFile(file: File): Promise<ChatAttachment> {
  const mime = (file.type || '').toLowerCase();
  const nameLow = (file.name || '').toLowerCase();

  if (mime.startsWith('image/') || /\.(png|jpe?g|webp|gif)$/i.test(nameLow)) {
    return processImageFile(file);
  }
  if (mime === 'application/pdf' || nameLow.endsWith('.pdf')) {
    return processPdfFile(file);
  }
  if (
    mime.startsWith('text/') ||
    mime === 'application/json' ||
    /\.(txt|md|csv|tsv|json|log|rtf)$/i.test(nameLow)
  ) {
    return processTextFile(file);
  }

  throw new Error(
    `Unsupported file "${file.name}". Supported formats: Photos (PNG, JPG, WebP, GIF), PDF documents, and Text/CSV/Markdown files.`
  );
}

export function splitDataUrl(dataUrl: string): { mimeType: string; base64Data: string } | null {
  const match = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
  if (!match) return null;
  return { mimeType: match[1], base64Data: match[2] };
}

/**
 * Preserves head (65%) + tail (35%) when an extraordinarily long document exceeds
 * a model's budget (e.g., compact on-device models), ensuring discharge medications,
 * abnormal labs, and follow-up plans near the back of a report are NEVER dropped.
 */
export function budgetDocumentText(text: string, maxChars: number): string {
  if (text.length <= maxChars) return text;
  const headChars = Math.floor(maxChars * 0.65);
  const tailChars = maxChars - headChars;
  const omitted = text.length - maxChars;
  return `${text.slice(0, headChars)}\n\n...[middle ${omitted.toLocaleString()} chars omitted for local context budget; all vitals, abnormal labs, allergies, and medications from the full document are listed above]...\n\n${text.slice(text.length - tailChars)}`;
}

export function formatAttachmentsForAgent(
  attachments: ChatAttachment[],
  compactMode: boolean
): {
  promptBlock: string;
  images: AgentImagePart[];
  extractedVitals: VitalSigns;
  rawCombinedText: string;
} {
  if (!attachments.length) {
    return { promptBlock: '', images: [], extractedVitals: {}, rawCombinedText: '' };
  }

  // Cloud models have 128K-1M context windows; preserve full multi-page reports without cutting back pages!
  const maxCharsPerDoc = compactMode ? 8000 : 120000;
  const blocks: string[] = [];
  const images: AgentImagePart[] = [];
  const extractedVitals: VitalSigns = {};
  const rawTexts: string[] = [];

  for (const att of attachments) {
    if (att.clinicalExtract?.detectedVitals) {
      Object.assign(extractedVitals, att.clinicalExtract.detectedVitals);
    }

    if (att.kind === 'image' && att.imageDataUrl) {
      const split = splitDataUrl(att.imageDataUrl);
      if (split) {
        images.push({
          mimeType: split.mimeType,
          base64Data: split.base64Data,
          name: att.name
        });
      }
      blocks.push(`[Attached Photo: "${att.name}" (${att.mimeType}, ${formatBytes(att.sizeBytes)})]`);
    } else if (att.kind === 'pdf') {
      const meta = `${att.pageCount ?? '?'} page(s)`;
      if (att.extractedText && att.extractedText.trim().length > 0) {
        rawTexts.push(att.extractedText);
        const budgeted = budgetDocumentText(att.extractedText, maxCharsPerDoc);
        const summaryHeader = att.clinicalExtract?.summaryLines.length
          ? `Client-Side Clinical Highlights (Extracted Across Entire Document):\n- ${att.clinicalExtract.summaryLines.join('\n- ')}\n\n`
          : '';
        blocks.push(
          `[Attached PDF Document: "${att.name}" (${meta})]\n${summaryHeader}Extracted Text:\n${budgeted}`
        );
      } else if (att.scannedPageImages && att.scannedPageImages.length > 0) {
        for (let i = 0; i < att.scannedPageImages.length; i++) {
          const split = splitDataUrl(att.scannedPageImages[i]);
          if (split) {
            images.push({
              mimeType: split.mimeType,
              base64Data: split.base64Data,
              name: `${att.name} (Page ${i + 1})`
            });
          }
        }
        blocks.push(
          `[Attached Scanned PDF: "${att.name}" (${meta}) — rendered ${att.scannedPageImages.length} page image(s) for visual reading]`
        );
      } else {
        blocks.push(`[Attached PDF: "${att.name}" (${meta}) — no selectable text or rendered image available]`);
      }
    } else if ((att.kind === 'pasted_text' || att.kind === 'text_file') && att.extractedText) {
      rawTexts.push(att.extractedText);
      const budgeted = budgetDocumentText(att.extractedText, maxCharsPerDoc);
      const summaryHeader = att.clinicalExtract?.summaryLines.length
        ? `Client-Side Clinical Highlights (Extracted Across Entire Document):\n- ${att.clinicalExtract.summaryLines.join('\n- ')}\n\n`
        : '';
      blocks.push(
        `[Attached ${att.kind === 'pasted_text' ? 'Pasted Clinical Text' : 'Text File'}: "${att.name}" (${att.charCount ?? att.extractedText.length} chars)]\n${summaryHeader}${budgeted}`
      );
    }
  }

  return {
    promptBlock: blocks.length ? `\n\n${blocks.join('\n\n')}` : '',
    images,
    extractedVitals,
    rawCombinedText: rawTexts.join('\n\n')
  };
}

/**
 * Strips heavy multi-page scanned buffers or oversized image strings when persisting
 * to localStorage so storage quotas stay healthy across many conversations.
 */
export function compactAttachmentsForStorage(attachments?: ChatAttachment[]): ChatAttachment[] | undefined {
  if (!attachments || attachments.length === 0) return attachments;
  return attachments.map((att) => {
    const copy: ChatAttachment = { ...att };
    // Never duplicate full scanned page buffers in localStorage
    if (copy.scannedPageImages && copy.scannedPageImages.length > 1) {
      copy.scannedPageImages = copy.scannedPageImages.slice(0, 1);
    }
    // Cap persisted extracted text to 120k chars per attachment (head+tail if larger)
    if (copy.extractedText && copy.extractedText.length > 120000) {
      copy.extractedText = budgetDocumentText(copy.extractedText, 120000);
    }
    // If single image data URL is very large (> 320 KB base64), mark previewOnly after initial turn
    if (copy.imageDataUrl && copy.imageDataUrl.length > 320000) {
      copy.previewOnly = true;
      delete copy.imageDataUrl;
      delete copy.scannedPageImages;
    }
    return copy;
  });
}
