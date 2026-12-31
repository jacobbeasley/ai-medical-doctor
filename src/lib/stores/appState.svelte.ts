import { getLocalStorage, safeReadJSON, safeWriteJSON, STORAGE_KEYS } from './storage';

export type AppTab = 'chat' | 'wiki' | 'profile';
export type WikiSubView = 'protocols' | 'medlineplus' | 'drugs' | 'labs' | 'skills' | 'calculators';
export type ThemeMode = 'light' | 'dark';

export const CONSENT_VERSION = '1.0';

export interface ConsentRecord {
  version: string;
  acceptedAt: string;
  checkboxes: {
    educationalOnly: boolean;
    notForEmergencies: boolean;
    byokNonLiability: boolean;
    localAndCloudPrivacy: boolean;
  };
}

function detectInitialTheme(): ThemeMode {
  const saved = safeReadJSON<{ mode?: ThemeMode } | null>(
    getLocalStorage(),
    STORAGE_KEYS.theme,
    null
  );
  if (saved?.mode === 'light' || saved?.mode === 'dark') {
    return saved.mode;
  }
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

function loadConsentRecord(): ConsentRecord | null {
  const rec = safeReadJSON<ConsentRecord | null>(getLocalStorage(), STORAGE_KEYS.consent, null);
  if (
    rec &&
    rec.version === CONSENT_VERSION &&
    rec.checkboxes?.educationalOnly &&
    rec.checkboxes?.notForEmergencies &&
    rec.checkboxes?.byokNonLiability &&
    rec.checkboxes?.localAndCloudPrivacy
  ) {
    return rec;
  }
  return null;
}

class AppStateStore {
  activeTab = $state<AppTab>('chat');
  wikiSubView = $state<WikiSubView>('protocols');
  selectedArticleId = $state<string>('acute-pharyngitis');
  selectedMedlineId = $state<string | null>(null);
  selectedDrugId = $state<string | null>(null);
  selectedLabTestId = $state<string | null>(null);
  selectedCalculatorId = $state<string>('centor');
  cameFromChat = $state<boolean>(false);

  theme = $state<ThemeMode>(detectInitialTheme());
  consent = $state<ConsentRecord | null>(loadConsentRecord());

  settingsModalOpen = $state<boolean>(false);
  consentModalOpen = $state<boolean>(false);
  mobileConversationsOpen = $state<boolean>(false);
  mobileChartOpen = $state<boolean>(false);

  statusAnnouncement = $state<string>('');

  get hasValidConsent(): boolean {
    return this.consent !== null && this.consent.version === CONSENT_VERSION;
  }

  constructor() {
    this.applyThemeToDom(this.theme);
    if (typeof window !== 'undefined') {
      this.syncFromHash();
      window.addEventListener('hashchange', () => this.syncFromHash());
    }
  }

  private applyThemeToDom(mode: ThemeMode): void {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', mode);
    }
  }

  announce(message: string): void {
    this.statusAnnouncement = '';
    setTimeout(() => {
      this.statusAnnouncement = message;
    }, 20);
  }

  toggleTheme(): void {
    this.theme = this.theme === 'light' ? 'dark' : 'light';
    this.applyThemeToDom(this.theme);
    safeWriteJSON(getLocalStorage(), STORAGE_KEYS.theme, { mode: this.theme });
  }

  acceptConsent(): void {
    const rec: ConsentRecord = {
      version: CONSENT_VERSION,
      acceptedAt: new Date().toISOString(),
      checkboxes: {
        educationalOnly: true,
        notForEmergencies: true,
        byokNonLiability: true,
        localAndCloudPrivacy: true
      }
    };
    this.consent = rec;
    this.consentModalOpen = false;
    safeWriteJSON(getLocalStorage(), STORAGE_KEYS.consent, rec);
    this.announce('Informed consent accepted. Triage Chat unlocked.');
  }

  revokeConsent(): void {
    this.consent = null;
    getLocalStorage()?.removeItem(STORAGE_KEYS.consent);
    this.consentModalOpen = false;
    this.announce('Consent cleared. Triage Chat locked until re-confirmed.');
  }

  reloadFromStorage(): void {
    this.consent = loadConsentRecord();
    this.theme = detectInitialTheme();
    this.applyThemeToDom(this.theme);
  }

  private scrollToTop(): void {
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }

  setTab(tab: AppTab, updateHash = true): void {
    const changed = this.activeTab !== tab;
    this.activeTab = tab;
    this.mobileConversationsOpen = false;
    this.mobileChartOpen = false;
    if (tab !== 'wiki') {
      this.cameFromChat = false;
    }
    if (updateHash && typeof window !== 'undefined') {
      const target =
        tab === 'wiki'
          ? this.wikiSubView === 'protocols'
            ? `#/wiki/${this.selectedArticleId}`
            : `#/wiki/${this.wikiSubView}`
          : `#/${tab}`;
      if (window.location.hash !== target) {
        window.history.replaceState(null, '', target);
      }
    }
    if (changed) {
      this.scrollToTop();
    }
  }

  openWikiArticle(articleId: string, fromChat = false): void {
    this.cameFromChat = fromChat;
    this.selectedArticleId = articleId;
    this.wikiSubView = 'protocols';
    this.activeTab = 'wiki';
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', `#/wiki/${articleId}`);
    }
    this.scrollToTop();
  }

  openMedlineTopic(topicId: string, fromChat = false): void {
    this.cameFromChat = fromChat;
    this.selectedMedlineId = topicId;
    this.wikiSubView = 'medlineplus';
    this.activeTab = 'wiki';
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', `#/wiki/medlineplus/${topicId}`);
    }
    this.scrollToTop();
  }

  openDrugSafety(drugId?: string, fromChat = false): void {
    this.cameFromChat = fromChat;
    if (drugId) this.selectedDrugId = drugId;
    this.wikiSubView = 'drugs';
    this.activeTab = 'wiki';
    if (typeof window !== 'undefined') {
      window.history.replaceState(
        null,
        '',
        drugId ? `#/wiki/drugs/${drugId}` : '#/wiki/drugs'
      );
    }
    this.scrollToTop();
  }

  openLabTest(labId?: string, fromChat = false): void {
    this.cameFromChat = fromChat;
    if (labId) this.selectedLabTestId = labId;
    this.wikiSubView = 'labs';
    this.activeTab = 'wiki';
    if (typeof window !== 'undefined') {
      window.history.replaceState(
        null,
        '',
        labId ? `#/wiki/labs/${labId}` : '#/wiki/labs'
      );
    }
    this.scrollToTop();
  }

  openWikiSkills(fromChat = false): void {
    this.cameFromChat = fromChat;
    this.wikiSubView = 'skills';
    this.activeTab = 'wiki';
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', '#/wiki/skills');
    }
    this.scrollToTop();
  }

  openWikiCalculator(calcId?: string, fromChat = false): void {
    this.cameFromChat = fromChat;
    if (calcId) this.selectedCalculatorId = calcId;
    this.wikiSubView = 'calculators';
    this.activeTab = 'wiki';
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', '#/wiki/calculators');
    }
    this.scrollToTop();
  }

  syncFromHash(): void {
    if (typeof window === 'undefined') return;
    const hash = window.location.hash.replace(/^#\/?/, '');
    if (!hash || hash === 'chat') {
      this.activeTab = 'chat';
      return;
    }
    if (hash === 'profile') {
      this.activeTab = 'profile';
      return;
    }
    if (hash.startsWith('wiki')) {
      this.activeTab = 'wiki';
      const parts = hash.split('/').filter(Boolean);
      const sub = parts[1];
      if (sub === 'skills') {
        this.wikiSubView = 'skills';
      } else if (sub === 'calculators') {
        this.wikiSubView = 'calculators';
      } else if (sub === 'medlineplus') {
        this.wikiSubView = 'medlineplus';
        if (parts[2]) this.selectedMedlineId = parts[2];
      } else if (sub === 'drugs') {
        this.wikiSubView = 'drugs';
        if (parts[2]) this.selectedDrugId = parts[2];
      } else if (sub === 'labs') {
        this.wikiSubView = 'labs';
        if (parts[2]) this.selectedLabTestId = parts[2];
      } else if (sub && sub !== 'protocols') {
        this.wikiSubView = 'protocols';
        this.selectedArticleId = sub;
      } else {
        this.wikiSubView = 'protocols';
      }
    }
  }
}

export const appState = new AppStateStore();
