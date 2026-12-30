import type {
  AllergyEntry,
  HealthMemory,
  HealthProfile,
  HighRiskMedFlag,
  MedicationEntry,
  MemoryCategory,
  MemoryProposal
} from '../types/medical';
import type { ChatSession } from '../types/ai';
import {
  createId,
  getLocalStorage,
  safeReadJSON,
  safeWriteJSON,
  STORAGE_KEYS
} from './storage';

export const PROFILE_SCHEMA_VERSION = 1;
export const BACKUP_SCHEMA_VERSION = 1;

export interface TriageKitBackupBundle {
  app: 'TriageKit';
  schemaVersion: number;
  exportedAt: string;
  profile: HealthProfile;
  sessions?: ChatSession[];
}

export function createEmptyProfile(): HealthProfile {
  return {
    schemaVersion: PROFILE_SCHEMA_VERSION,
    displayName: '',
    ageYears: null,
    biologicalSex: '',
    pregnancyStatus: '',
    heightInches: null,
    weightLbs: null,
    allergies: [],
    medications: [],
    chronicConditions: [],
    pastSurgeries: [],
    baselineVitals: {
      bp: '',
      restingHr: null
    },
    emergencyContact: '',
    memories: [],
    updatedAt: new Date().toISOString()
  };
}

export function migrateProfile(raw: unknown): HealthProfile {
  const base = createEmptyProfile();
  if (!raw || typeof raw !== 'object') return base;
  const obj = raw as Record<string, unknown>;

  return {
    schemaVersion: PROFILE_SCHEMA_VERSION,
    displayName: typeof obj.displayName === 'string' ? obj.displayName : '',
    ageYears: typeof obj.ageYears === 'number' && !Number.isNaN(obj.ageYears) ? obj.ageYears : null,
    biologicalSex:
      obj.biologicalSex === 'female' ||
      obj.biologicalSex === 'male' ||
      obj.biologicalSex === 'intersex' ||
      obj.biologicalSex === 'prefer_not_to_say'
        ? obj.biologicalSex
        : '',
    pregnancyStatus:
      obj.pregnancyStatus === 'not_applicable' ||
      obj.pregnancyStatus === 'not_pregnant' ||
      obj.pregnancyStatus === 'pregnant' ||
      obj.pregnancyStatus === 'postpartum'
        ? obj.pregnancyStatus
        : '',
    heightInches:
      typeof obj.heightInches === 'number' && !Number.isNaN(obj.heightInches)
        ? obj.heightInches
        : null,
    weightLbs:
      typeof obj.weightLbs === 'number' && !Number.isNaN(obj.weightLbs) ? obj.weightLbs : null,
    allergies: Array.isArray(obj.allergies)
      ? obj.allergies
          .filter((a): a is Record<string, unknown> => Boolean(a && typeof a === 'object'))
          .map((a): AllergyEntry => ({
            id: typeof a.id === 'string' ? a.id : createId('alg'),
            substance: String(a.substance ?? '').trim(),
            category:
              a.category === 'medication' ||
              a.category === 'food' ||
              a.category === 'environmental'
                ? a.category
                : 'other',
            reaction: String(a.reaction ?? '').trim(),
            severity:
              a.severity === 'mild' || a.severity === 'moderate' || a.severity === 'severe'
                ? a.severity
                : 'moderate'
          }))
          .filter((a) => a.substance.length > 0)
      : [],
    medications: Array.isArray(obj.medications)
      ? obj.medications
          .filter((m): m is Record<string, unknown> => Boolean(m && typeof m === 'object'))
          .map((m): MedicationEntry => ({
            id: typeof m.id === 'string' ? m.id : createId('med'),
            name: String(m.name ?? '').trim(),
            dose: String(m.dose ?? '').trim(),
            frequency: String(m.frequency ?? '').trim(),
            purpose: String(m.purpose ?? '').trim(),
            highRiskFlag:
              m.highRiskFlag === 'anticoagulant' ||
              m.highRiskFlag === 'immunosuppressant' ||
              m.highRiskFlag === 'insulin_sulfonylurea' ||
              m.highRiskFlag === 'antiplatelet'
                ? m.highRiskFlag
                : 'none'
          }))
          .filter((m) => m.name.length > 0)
      : [],
    chronicConditions: Array.isArray(obj.chronicConditions)
      ? obj.chronicConditions.map((c) => String(c).trim()).filter(Boolean)
      : [],
    pastSurgeries: Array.isArray(obj.pastSurgeries)
      ? obj.pastSurgeries.map((s) => String(s).trim()).filter(Boolean)
      : [],
    baselineVitals:
      obj.baselineVitals && typeof obj.baselineVitals === 'object'
        ? {
            bp: typeof (obj.baselineVitals as Record<string, unknown>).bp === 'string'
              ? String((obj.baselineVitals as Record<string, unknown>).bp)
              : '',
            restingHr:
              typeof (obj.baselineVitals as Record<string, unknown>).restingHr === 'number'
                ? Number((obj.baselineVitals as Record<string, unknown>).restingHr)
                : null
          }
        : { bp: '', restingHr: null },
    emergencyContact: typeof obj.emergencyContact === 'string' ? obj.emergencyContact : '',
    memories: Array.isArray(obj.memories)
      ? obj.memories
          .filter((m): m is Record<string, unknown> => Boolean(m && typeof m === 'object'))
          .map((m): HealthMemory => ({
            id: typeof m.id === 'string' ? m.id : createId('mem'),
            category:
              m.category === 'symptom_pattern' ||
              m.category === 'medication_tolerance' ||
              m.category === 'past_episode' ||
              m.category === 'care_preference' ||
              m.category === 'lifestyle_context'
                ? m.category
                : 'symptom_pattern',
            note: String(m.note ?? '').trim(),
            createdAt: typeof m.createdAt === 'string' ? m.createdAt : new Date().toISOString(),
            pinned: Boolean(m.pinned),
            source: m.source === 'ai_confirmed' ? 'ai_confirmed' : 'user'
          }))
          .filter((m) => m.note.length > 0)
      : [],
    updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : new Date().toISOString()
  };
}

export function validateBackupJson(rawText: string): {
  valid: boolean;
  error?: string;
  bundle?: TriageKitBackupBundle;
} {
  try {
    const parsed = JSON.parse(rawText) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') {
      return { valid: false, error: 'File does not contain a JSON object.' };
    }
    // Accept either a TriageKitBackupBundle or a direct HealthProfile object
    let profileRaw: unknown;
    let sessionsRaw: ChatSession[] | undefined;

    if (parsed.profile && typeof parsed.profile === 'object') {
      profileRaw = parsed.profile;
      if (Array.isArray(parsed.sessions)) {
        sessionsRaw = parsed.sessions.filter(
          (s): s is ChatSession =>
            Boolean(s && typeof s === 'object' && typeof (s as ChatSession).id === 'string' && Array.isArray((s as ChatSession).messages))
        );
      }
    } else if (
      'allergies' in parsed ||
      'medications' in parsed ||
      'memories' in parsed ||
      'chronicConditions' in parsed
    ) {
      profileRaw = parsed;
    } else {
      return {
        valid: false,
        error: 'Unrecognized JSON format. Please select a TriageKit .json export file.'
      };
    }

    const profile = migrateProfile(profileRaw);
    return {
      valid: true,
      bundle: {
        app: 'TriageKit',
        schemaVersion: BACKUP_SCHEMA_VERSION,
        exportedAt:
          typeof parsed.exportedAt === 'string' ? parsed.exportedAt : new Date().toISOString(),
        profile,
        sessions: sessionsRaw
      }
    };
  } catch (err) {
    return {
      valid: false,
      error: `Invalid JSON syntax: ${err instanceof Error ? err.message : 'Unable to parse file'}`
    };
  }
}

export function mergeProfiles(existing: HealthProfile, incoming: HealthProfile): HealthProfile {
  const allergyKey = (a: AllergyEntry) => a.substance.toLowerCase();
  const medKey = (m: MedicationEntry) => m.name.toLowerCase();
  const memKey = (m: HealthMemory) => m.note.toLowerCase();

  const mergedAllergies = [...existing.allergies];
  for (const a of incoming.allergies) {
    if (!mergedAllergies.some((e) => allergyKey(e) === allergyKey(a))) {
      mergedAllergies.push({ ...a, id: createId('alg') });
    }
  }

  const mergedMeds = [...existing.medications];
  for (const m of incoming.medications) {
    if (!mergedMeds.some((e) => medKey(e) === medKey(m))) {
      mergedMeds.push({ ...m, id: createId('med') });
    }
  }

  const mergedConds = Array.from(
    new Set([...existing.chronicConditions, ...incoming.chronicConditions])
  );
  const mergedSurgeries = Array.from(
    new Set([...existing.pastSurgeries, ...incoming.pastSurgeries])
  );

  const mergedMemories = [...existing.memories];
  for (const m of incoming.memories) {
    if (!mergedMemories.some((e) => memKey(e) === memKey(m))) {
      mergedMemories.push({ ...m, id: createId('mem') });
    }
  }

  return {
    schemaVersion: PROFILE_SCHEMA_VERSION,
    displayName: existing.displayName || incoming.displayName,
    ageYears: existing.ageYears ?? incoming.ageYears,
    biologicalSex: existing.biologicalSex || incoming.biologicalSex,
    pregnancyStatus: existing.pregnancyStatus || incoming.pregnancyStatus,
    heightInches: existing.heightInches ?? incoming.heightInches,
    weightLbs: existing.weightLbs ?? incoming.weightLbs,
    allergies: mergedAllergies,
    medications: mergedMeds,
    chronicConditions: mergedConds,
    pastSurgeries: mergedSurgeries,
    baselineVitals: {
      bp: existing.baselineVitals.bp || incoming.baselineVitals.bp,
      restingHr: existing.baselineVitals.restingHr ?? incoming.baselineVitals.restingHr
    },
    emergencyContact: existing.emergencyContact || incoming.emergencyContact,
    memories: mergedMemories,
    updatedAt: new Date().toISOString()
  };
}

class ProfileStore {
  profile = $state<HealthProfile>(
    migrateProfile(safeReadJSON(getLocalStorage(), STORAGE_KEYS.profile, null))
  );

  get bmi(): number | null {
    if (!this.profile.heightInches || !this.profile.weightLbs) return null;
    if (this.profile.heightInches <= 0 || this.profile.weightLbs <= 0) return null;
    return Number(
      ((this.profile.weightLbs / (this.profile.heightInches * this.profile.heightInches)) * 703).toFixed(1)
    );
  }

  get hasHighRiskMed(): boolean {
    return this.profile.medications.some((m) => m.highRiskFlag !== 'none');
  }

  get totalItemsCount(): number {
    return (
      this.profile.allergies.length +
      this.profile.medications.length +
      this.profile.chronicConditions.length +
      this.profile.memories.length
    );
  }

  persist(): void {
    this.profile.updatedAt = new Date().toISOString();
    safeWriteJSON(getLocalStorage(), STORAGE_KEYS.profile, this.profile);
  }

  updateDemographics(
    patch: Partial<
      Pick<
        HealthProfile,
        | 'displayName'
        | 'ageYears'
        | 'biologicalSex'
        | 'pregnancyStatus'
        | 'heightInches'
        | 'weightLbs'
        | 'emergencyContact'
        | 'baselineVitals'
      >
    >
  ): void {
    Object.assign(this.profile, patch);
    this.persist();
  }

  addAllergy(entry: Omit<AllergyEntry, 'id'>): void {
    if (!entry.substance.trim()) return;
    this.profile.allergies.push({
      ...entry,
      id: createId('alg'),
      substance: entry.substance.trim(),
      reaction: entry.reaction.trim()
    });
    this.persist();
  }

  removeAllergy(id: string): void {
    this.profile.allergies = this.profile.allergies.filter((a) => a.id !== id);
    this.persist();
  }

  addMedication(entry: Omit<MedicationEntry, 'id'>): void {
    if (!entry.name.trim()) return;
    this.profile.medications.push({
      ...entry,
      id: createId('med'),
      name: entry.name.trim(),
      dose: entry.dose.trim(),
      frequency: entry.frequency.trim(),
      purpose: entry.purpose.trim()
    });
    this.persist();
  }

  removeMedication(id: string): void {
    this.profile.medications = this.profile.medications.filter((m) => m.id !== id);
    this.persist();
  }

  addCondition(cond: string): void {
    const clean = cond.trim();
    if (!clean) return;
    if (!this.profile.chronicConditions.some((c) => c.toLowerCase() === clean.toLowerCase())) {
      this.profile.chronicConditions.push(clean);
      this.persist();
    }
  }

  removeCondition(cond: string): void {
    this.profile.chronicConditions = this.profile.chronicConditions.filter((c) => c !== cond);
    this.persist();
  }

  addSurgery(surgery: string): void {
    const clean = surgery.trim();
    if (!clean) return;
    if (!this.profile.pastSurgeries.some((s) => s.toLowerCase() === clean.toLowerCase())) {
      this.profile.pastSurgeries.push(clean);
      this.persist();
    }
  }

  removeSurgery(surgery: string): void {
    this.profile.pastSurgeries = this.profile.pastSurgeries.filter((s) => s !== surgery);
    this.persist();
  }

  addMemory(
    note: string,
    category: MemoryCategory = 'symptom_pattern',
    source: 'user' | 'ai_confirmed' = 'user',
    pinned = false
  ): void {
    const clean = note.trim();
    if (!clean) return;
    this.profile.memories.unshift({
      id: createId('mem'),
      category,
      note: clean,
      createdAt: new Date().toISOString(),
      pinned,
      source
    });
    this.persist();
  }

  updateMemory(id: string, note: string, category: MemoryCategory): void {
    const mem = this.profile.memories.find((m) => m.id === id);
    if (!mem || !note.trim()) return;
    mem.note = note.trim();
    mem.category = category;
    this.persist();
  }

  togglePinMemory(id: string): void {
    const mem = this.profile.memories.find((m) => m.id === id);
    if (!mem) return;
    mem.pinned = !mem.pinned;
    this.persist();
  }

  removeMemory(id: string): void {
    this.profile.memories = this.profile.memories.filter((m) => m.id !== id);
    this.persist();
  }

  applyConfirmedProposal(proposal: MemoryProposal): void {
    if (proposal.target === 'allergy') {
      const name = proposal.structuredData?.name || proposal.summary;
      this.addAllergy({
        substance: name,
        category: 'medication',
        reaction: proposal.structuredData?.reaction || 'Reported in chat',
        severity: 'moderate'
      });
    } else if (proposal.target === 'medication') {
      const name = proposal.structuredData?.name || proposal.summary;
      const flag: HighRiskMedFlag = proposal.structuredData?.highRiskFlag ?? 'none';
      this.addMedication({
        name,
        dose: proposal.structuredData?.dose || '',
        frequency: '',
        purpose: proposal.reason || 'Reported in chat',
        highRiskFlag: flag
      });
    } else if (proposal.target === 'condition') {
      this.addCondition(proposal.structuredData?.name || proposal.summary);
    } else {
      this.addMemory(proposal.summary, proposal.category ?? 'symptom_pattern', 'ai_confirmed');
    }
  }

  buildExportBundle(sessions?: ChatSession[]): TriageKitBackupBundle {
    return {
      app: 'TriageKit',
      schemaVersion: BACKUP_SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      profile: JSON.parse(JSON.stringify(this.profile)) as HealthProfile,
      ...(sessions ? { sessions: JSON.parse(JSON.stringify(sessions)) as ChatSession[] } : {})
    };
  }

  importProfile(incoming: HealthProfile, mode: 'merge' | 'replace'): void {
    if (mode === 'replace') {
      this.profile = migrateProfile(incoming);
    } else {
      this.profile = mergeProfiles(this.profile, migrateProfile(incoming));
    }
    this.persist();
  }

  reset(): void {
    this.profile = createEmptyProfile();
    this.persist();
  }

  reloadFromStorage(): void {
    this.profile = migrateProfile(safeReadJSON(getLocalStorage(), STORAGE_KEYS.profile, null));
  }

  serializeForAI(compact = false): Record<string, unknown> {
    const p = this.profile;
    const pinned = p.memories.filter((m) => m.pinned);
    const unpinned = p.memories
      .filter((m) => !m.pinned)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    // Always preserve ALL pinned memories (even in compact mode) + generous recent history
    const selectedMemories = compact
      ? [...pinned, ...unpinned.slice(0, 8)]
      : [...pinned, ...unpinned.slice(0, Math.max(0, 50 - pinned.length))];

    return {
      enabled: true,
      ageYears: p.ageYears,
      biologicalSex: p.biologicalSex || undefined,
      pregnancyStatus: p.pregnancyStatus || undefined,
      bmi: this.bmi ?? undefined,
      allergies: p.allergies.map((a) => `${a.substance} (${a.reaction || a.severity})`),
      medications: p.medications.map((m) => ({
        name: m.name,
        dose: m.dose || undefined,
        highRiskFlag: m.highRiskFlag !== 'none' ? m.highRiskFlag : undefined
      })),
      chronicConditions: p.chronicConditions,
      pastSurgeries: p.pastSurgeries.length ? p.pastSurgeries : undefined,
      baselineVitals: p.baselineVitals.bp || p.baselineVitals.restingHr ? p.baselineVitals : undefined,
      savedMemories: selectedMemories.map((m) => `[${m.category}${m.pinned ? ' · PINNED' : ''}] ${m.note}`)
    };
  }
}

export const profileStore = new ProfileStore();
