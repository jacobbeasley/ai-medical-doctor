import { beforeEach, describe, expect, it } from 'vitest';
import {
  profileStore,
  validateBackupJson
} from '../src/lib/stores/profile.svelte';
import { sessionsStore } from '../src/lib/stores/sessions.svelte';
import { STORAGE_KEYS, wipeTriageKitStorage } from '../src/lib/stores/storage';

describe('Local Health Profile, Memories, JSON Backup & Multi-Conversation Storage', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    profileStore.reset();
    sessionsStore.clearAllSessions();
  });

  it('persists structured SAMPLE profile, calculates BMI, and applies confirmed memory proposals', () => {
    profileStore.updateDemographics({
      displayName: 'Jordan',
      ageYears: 34,
      heightInches: 68,
      weightLbs: 154
    });
    expect(profileStore.bmi).toBe(23.4);

    profileStore.applyConfirmedProposal({
      id: 'p1',
      target: 'medication',
      summary: 'Apixaban 5 mg',
      structuredData: { name: 'Apixaban', dose: '5 mg', highRiskFlag: 'anticoagulant' },
      reason: 'Important bleeding/head-injury modifier',
      status: 'pending',
      createdAt: new Date().toISOString()
    });
    profileStore.applyConfirmedProposal({
      id: 'p2',
      target: 'memory_note',
      category: 'medication_tolerance',
      summary: 'Ibuprofen causes stomach upset',
      reason: 'OTC guidance preference',
      status: 'pending',
      createdAt: new Date().toISOString()
    });

    expect(profileStore.hasHighRiskMed).toBe(true);
    expect(profileStore.profile.medications[0].name).toBe('Apixaban');
    expect(profileStore.profile.memories[0].source).toBe('ai_confirmed');
  });

  it('exports & validates .json backup and restores cleanly in Merge and Replace modes', () => {
    profileStore.addAllergy({
      substance: 'Penicillin',
      category: 'medication',
      reaction: 'Hives',
      severity: 'moderate'
    });
    profileStore.addMemory('Migraines triggered by dehydration', 'symptom_pattern');

    const chat1 = sessionsStore.createSession(true);
    sessionsStore.renameSession(chat1.id, 'Migraine Check');

    const bundle = profileStore.buildExportBundle(sessionsStore.sessions);
    const jsonText = JSON.stringify(bundle);

    // Reject malformed JSON
    expect(validateBackupJson('{ not valid json').valid).toBe(false);
    expect(validateBackupJson('{"foo":"bar"}').valid).toBe(false);

    // Wipe and restore via Replace
    profileStore.reset();
    sessionsStore.clearAllSessions();
    const parsed = validateBackupJson(jsonText);
    expect(parsed.valid).toBe(true);
    profileStore.importProfile(parsed.bundle!.profile, 'replace');
    sessionsStore.importSessions(parsed.bundle!.sessions!, 'replace');

    expect(profileStore.profile.allergies).toHaveLength(1);
    expect(profileStore.profile.memories).toHaveLength(1);
    expect(sessionsStore.sessions.some((s) => s.title === 'Migraine Check')).toBe(true);

    // Merge mode preserves existing items and deduplicates incoming duplicates
    profileStore.addMemory('Prefers morning clinic appointments', 'care_preference');
    profileStore.importProfile(parsed.bundle!.profile, 'merge');
    expect(profileStore.profile.allergies).toHaveLength(1);
    expect(profileStore.profile.memories).toHaveLength(2);
  });

  it('supports multiple persistent conversations with independent profile toggles', () => {
    const s1 = sessionsStore.createSession(true);
    const s2 = sessionsStore.createSession(false);

    sessionsStore.renameSession(s1.id, 'My Sore Throat');
    sessionsStore.renameSession(s2.id, 'Child Ear Pain');

    expect(s1.includeProfile).toBe(true);
    expect(s2.includeProfile).toBe(false);

    sessionsStore.selectSession(s1.id);
    expect(sessionsStore.activeSession.title).toBe('My Sore Throat');

    sessionsStore.reloadFromStorage();
    expect(sessionsStore.sessions.length).toBeGreaterThanOrEqual(2);
    expect(sessionsStore.activeSession.title).toBe('My Sore Throat');

    sessionsStore.deleteSession(s1.id);
    expect(sessionsStore.sessions.some((s) => s.id === s1.id)).toBe(false);
  });

  it('selectively wipes ONLY triagekit_v1_* keys so other GitHub Pages repos are untouched', () => {
    localStorage.setItem('other_github_pages_app_state', 'keep-me');
    localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(profileStore.profile));

    const stats = wipeTriageKitStorage();
    expect(stats.removedLocal).toBeGreaterThan(0);
    expect(localStorage.getItem('other_github_pages_app_state')).toBe('keep-me');
    expect(localStorage.getItem(STORAGE_KEYS.profile)).toBeNull();
  });
});
