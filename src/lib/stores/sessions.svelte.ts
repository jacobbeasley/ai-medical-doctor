import type {
  AdpiePhase,
  CalculatorResult,
  DispositionTier,
  OldCartsData,
  PossibilityItem,
  RedFlagAlert,
  SampleData,
  SbarNotes,
  TriageChart,
  VitalSigns
} from '../types/medical';
import type { ChatMessage, ChatSession, TurnIntrospectionTrace } from '../types/ai';
import {
  createId,
  getLocalStorage,
  safeReadJSON,
  safeWriteJSON,
  STORAGE_KEYS
} from './storage';
import { compactAttachmentsForStorage } from '../utils/attachments';
import { compactTraceForStorage } from '../utils/traceSanitizer';

export const SESSIONS_SCHEMA_VERSION = 1;

interface PersistedSessionsState {
  schemaVersion: number;
  activeSessionId: string;
  sessions: ChatSession[];
}

export function createEmptyTriageChart(): TriageChart {
  return {
    adpiePhase: 'assess',
    chiefComplaint: '',
    dispositionTier: null,
    dispositionSummary: '',
    oldCarts: {},
    sample: {},
    vitals: {},
    reportedSymptoms: [],
    pertinentNegatives: [],
    redFlagsDetected: [],
    possibilitiesToDiscuss: [],
    calculatorResults: [],
    returnPrecautions: [],
    sbarNotes: {},
    citedKbIds: [],
    citedMedlineIds: [],
    citedDrugIds: [],
    citedLabIds: [],
    updatedAt: new Date().toISOString()
  };
}

export function createNewSession(includeProfile = true, title = 'New Triage Session'): ChatSession {
  const now = new Date().toISOString();
  return {
    id: createId('chat'),
    title,
    autoTitled: true,
    createdAt: now,
    updatedAt: now,
    includeProfile,
    messages: [],
    chart: createEmptyTriageChart(),
    emergencyAlerts: []
  };
}

function migrateSession(raw: unknown): ChatSession | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Partial<ChatSession>;
  if (typeof obj.id !== 'string') return null;
  const emptyChart = createEmptyTriageChart();
  return {
    id: obj.id,
    title: typeof obj.title === 'string' && obj.title.trim() ? obj.title : 'Triage Session',
    autoTitled: obj.autoTitled !== false,
    createdAt: typeof obj.createdAt === 'string' ? obj.createdAt : new Date().toISOString(),
    updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : new Date().toISOString(),
    includeProfile: obj.includeProfile !== false,
    messages: Array.isArray(obj.messages)
      ? obj.messages.map((m) => ({ ...m, streaming: false }))
      : [],
    chart: {
      ...emptyChart,
      ...(obj.chart ?? {}),
      oldCarts: { ...(obj.chart?.oldCarts ?? {}) },
      sample: { ...(obj.chart?.sample ?? {}) },
      vitals: { ...(obj.chart?.vitals ?? {}) },
      sbarNotes: { ...(obj.chart?.sbarNotes ?? {}) }
    },
    emergencyAlerts: Array.isArray(obj.emergencyAlerts) ? obj.emergencyAlerts : []
  };
}

function loadInitialSessions(): PersistedSessionsState {
  const raw = safeReadJSON<Partial<PersistedSessionsState> | null>(
    getLocalStorage(),
    STORAGE_KEYS.sessions,
    null
  );
  if (raw && Array.isArray(raw.sessions) && raw.sessions.length > 0) {
    const valid = raw.sessions
      .map(migrateSession)
      .filter((s): s is ChatSession => s !== null);
    if (valid.length > 0) {
      const activeId = valid.some((s) => s.id === raw.activeSessionId)
        ? String(raw.activeSessionId)
        : valid[0].id;
      return {
        schemaVersion: SESSIONS_SCHEMA_VERSION,
        activeSessionId: activeId,
        sessions: valid
      };
    }
  }
  const initial = createNewSession(true);
  return {
    schemaVersion: SESSIONS_SCHEMA_VERSION,
    activeSessionId: initial.id,
    sessions: [initial]
  };
}

export interface ChartPatch {
  adpiePhase?: AdpiePhase;
  chiefComplaint?: string;
  dispositionTier?: DispositionTier;
  dispositionSummary?: string;
  oldCarts?: OldCartsData;
  sample?: SampleData;
  vitals?: VitalSigns;
  reportedSymptoms?: string[];
  pertinentNegatives?: string[];
  possibilitiesToDiscuss?: PossibilityItem[];
  returnPrecautions?: string[];
  sbarNotes?: SbarNotes;
}

class SessionsStore {
  sessions = $state<ChatSession[]>([]);
  activeSessionId = $state<string>('');

  constructor() {
    const loaded = loadInitialSessions();
    this.sessions = loaded.sessions;
    this.activeSessionId = loaded.activeSessionId;
  }

  get activeSession(): ChatSession {
    const found = this.sessions.find((s) => s.id === this.activeSessionId);
    if (found) return found;
    if (this.sessions.length === 0) {
      const fresh = createNewSession(true);
      this.sessions = [fresh];
      this.activeSessionId = fresh.id;
      return fresh;
    }
    this.activeSessionId = this.sessions[0].id;
    return this.sessions[0];
  }

  persist(): void {
    const compactedSessions = this.sessions.map((s) => ({
      ...s,
      messages: s.messages.map((m) => {
        const next: ChatMessage = { ...m };
        if (m.attachments?.length) {
          next.attachments = compactAttachmentsForStorage(m.attachments);
        }
        if (m.trace) {
          next.trace = compactTraceForStorage(m.trace);
        }
        return next;
      })
    }));
    const payload: PersistedSessionsState = {
      schemaVersion: SESSIONS_SCHEMA_VERSION,
      activeSessionId: this.activeSessionId,
      sessions: compactedSessions
    };
    safeWriteJSON(getLocalStorage(), STORAGE_KEYS.sessions, payload);
  }

  createSession(includeProfile = true): ChatSession {
    const fresh = createNewSession(includeProfile);
    this.sessions.unshift(fresh);
    this.activeSessionId = fresh.id;
    this.persist();
    return fresh;
  }

  selectSession(id: string): void {
    if (this.sessions.some((s) => s.id === id)) {
      this.activeSessionId = id;
      this.persist();
    }
  }

  renameSession(id: string, title: string): void {
    const session = this.sessions.find((s) => s.id === id);
    if (!session || !title.trim()) return;
    session.title = title.trim().slice(0, 80);
    session.autoTitled = false;
    session.updatedAt = new Date().toISOString();
    this.persist();
  }

  toggleIncludeProfile(id: string, value?: boolean): void {
    const session = this.sessions.find((s) => s.id === id);
    if (!session) return;
    session.includeProfile = value !== undefined ? value : !session.includeProfile;
    session.updatedAt = new Date().toISOString();
    this.persist();
  }

  deleteSession(id: string): void {
    this.sessions = this.sessions.filter((s) => s.id !== id);
    if (this.sessions.length === 0) {
      const fresh = createNewSession(true);
      this.sessions = [fresh];
      this.activeSessionId = fresh.id;
    } else if (this.activeSessionId === id) {
      this.activeSessionId = this.sessions[0].id;
    }
    this.persist();
  }

  clearAllSessions(): void {
    const fresh = createNewSession(true);
    this.sessions = [fresh];
    this.activeSessionId = fresh.id;
    this.persist();
  }

  addMessage(sessionId: string, message: ChatMessage): void {
    const session = this.sessions.find((s) => s.id === sessionId);
    if (!session) return;
    session.messages.push(message);
    if (message.role === 'user' && session.autoTitled && session.messages.length <= 2) {
      const clean = message.content.replace(/\s+/g, ' ').trim();
      session.title = clean.length > 48 ? `${clean.slice(0, 48)}…` : clean || 'Triage Session';
    }
    session.updatedAt = new Date().toISOString();
    this.persist();
  }

  updateMessageTrace(sessionId: string, messageId: string, trace: TurnIntrospectionTrace): void {
    const session = this.sessions.find((s) => s.id === sessionId);
    const msg = session?.messages.find((m) => m.id === messageId);
    if (!msg) return;
    msg.trace = trace;
  }

  addEmergencyAlerts(sessionId: string, alerts: RedFlagAlert[]): void {
    const session = this.sessions.find((s) => s.id === sessionId);
    if (!session || alerts.length === 0) return;

    for (const alert of alerts) {
      if (!session.emergencyAlerts.some((e) => e.ruleId === alert.ruleId)) {
        session.emergencyAlerts.push(alert);
      }
      if (!session.chart.redFlagsDetected.some((e) => e.ruleId === alert.ruleId)) {
        session.chart.redFlagsDetected.push(alert);
      }
      if (
        session.chart.dispositionTier === null ||
        alert.tier < session.chart.dispositionTier
      ) {
        session.chart.dispositionTier = alert.tier;
        if (!session.chart.dispositionSummary) {
          session.chart.dispositionSummary = alert.immediateAction;
        }
      }
    }
    session.chart.updatedAt = new Date().toISOString();
    session.updatedAt = new Date().toISOString();
    this.persist();
  }

  addCalculatorResult(sessionId: string, result: CalculatorResult): void {
    const session = this.sessions.find((s) => s.id === sessionId);
    if (!session) return;
    const idx = session.chart.calculatorResults.findIndex(
      (c) => c.calculator === result.calculator
    );
    if (idx >= 0) {
      session.chart.calculatorResults[idx] = result;
    } else {
      session.chart.calculatorResults.push(result);
    }
    session.chart.updatedAt = new Date().toISOString();
    session.updatedAt = new Date().toISOString();
    this.persist();
  }

  addCitation(sessionId: string, kind: 'kb' | 'mp' | 'drug' | 'lab', id: string): void {
    const session = this.sessions.find((s) => s.id === sessionId);
    if (!session) return;
    if (kind === 'drug' && !session.chart.citedDrugIds) {
      session.chart.citedDrugIds = [];
    }
    if (kind === 'lab' && !session.chart.citedLabIds) {
      session.chart.citedLabIds = [];
    }
    const arr =
      kind === 'kb'
        ? session.chart.citedKbIds
        : kind === 'mp'
          ? session.chart.citedMedlineIds
          : kind === 'drug'
            ? (session.chart.citedDrugIds as string[])
            : (session.chart.citedLabIds as string[]);
    if (!arr.includes(id)) {
      arr.push(id);
      this.persist();
    }
  }

  patchTriageChart(sessionId: string, patch: ChartPatch): void {
    const session = this.sessions.find((s) => s.id === sessionId);
    if (!session) return;
    const chart = session.chart;

    if (patch.adpiePhase) chart.adpiePhase = patch.adpiePhase;
    if (patch.chiefComplaint) {
      chart.chiefComplaint = patch.chiefComplaint;
      if (session.autoTitled) {
        session.title = patch.chiefComplaint.slice(0, 56);
      }
    }
    if (patch.dispositionTier !== undefined) {
      // Never allow AI to silently downgrade below a deterministic Tier 1 emergency
      const hasDetTier1 = session.emergencyAlerts.some(
        (a) => a.source === 'deterministic_prescreen' && a.tier === 1
      );
      chart.dispositionTier = hasDetTier1 ? 1 : patch.dispositionTier;
    }
    if (patch.dispositionSummary) chart.dispositionSummary = patch.dispositionSummary;
    if (patch.oldCarts) chart.oldCarts = { ...chart.oldCarts, ...patch.oldCarts };
    if (patch.sample) chart.sample = { ...chart.sample, ...patch.sample };
    if (patch.vitals) chart.vitals = { ...chart.vitals, ...patch.vitals };
    if (patch.reportedSymptoms) {
      chart.reportedSymptoms = Array.from(
        new Set([...chart.reportedSymptoms, ...patch.reportedSymptoms])
      );
    }
    if (patch.pertinentNegatives) {
      chart.pertinentNegatives = Array.from(
        new Set([...chart.pertinentNegatives, ...patch.pertinentNegatives])
      );
    }
    if (patch.possibilitiesToDiscuss) {
      chart.possibilitiesToDiscuss = patch.possibilitiesToDiscuss;
    }
    if (patch.returnPrecautions) {
      chart.returnPrecautions = Array.from(
        new Set([...chart.returnPrecautions, ...patch.returnPrecautions])
      );
    }
    if (patch.sbarNotes) chart.sbarNotes = { ...chart.sbarNotes, ...patch.sbarNotes };

    chart.updatedAt = new Date().toISOString();
    session.updatedAt = new Date().toISOString();
    this.persist();
  }

  updateMemoryProposalStatus(
    sessionId: string,
    messageId: string,
    proposalId: string,
    status: 'accepted' | 'dismissed'
  ): void {
    const session = this.sessions.find((s) => s.id === sessionId);
    const msg = session?.messages.find((m) => m.id === messageId);
    const prop = msg?.memoryProposals?.find((p) => p.id === proposalId);
    if (!prop) return;
    prop.status = status;
    this.persist();
  }

  importSessions(incoming: ChatSession[], mode: 'merge' | 'replace'): void {
    const migrated = incoming
      .map(migrateSession)
      .filter((s): s is ChatSession => s !== null);
    if (migrated.length === 0) return;

    if (mode === 'replace') {
      this.sessions = migrated;
      this.activeSessionId = migrated[0].id;
    } else {
      for (const s of migrated) {
        if (!this.sessions.some((existing) => existing.id === s.id)) {
          this.sessions.push(s);
        }
      }
      this.sessions.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    }
    this.persist();
  }

  reloadFromStorage(): void {
    const loaded = loadInitialSessions();
    this.sessions = loaded.sessions;
    this.activeSessionId = loaded.activeSessionId;
  }
}

export const sessionsStore = new SessionsStore();
