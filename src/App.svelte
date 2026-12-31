<script lang="ts">
  import { onMount } from 'svelte';
  import ConsentModal from './components/ConsentModal.svelte';
  import Header from './components/Header.svelte';
  import SettingsModal from './components/SettingsModal.svelte';
  import ChatWorkspace from './components/chat/ChatWorkspace.svelte';
  import ProfileWorkspace from './components/profile/ProfileWorkspace.svelte';
  import WikiWorkspace from './components/wiki/WikiWorkspace.svelte';
  import { checkBrowserAiAvailability } from './lib/ai/providers/browserAi';
  import { probeWebGPUCapability } from './lib/ai/providers/webllmHardware';
  import { appState } from './lib/stores/appState.svelte';
  import { settingsStore } from './lib/stores/settings.svelte';

  onMount(async () => {
    const [browserStatus, webgpuCap] = await Promise.all([
      checkBrowserAiAvailability(),
      probeWebGPUCapability()
    ]);
    settingsStore.setBrowserAiStatus(browserStatus);
    settingsStore.setWebGPUCapability(webgpuCap);
  });

  // Only enforce the blocking Consent Gate when the user is on the Triage Chat tab
  let needsBlockingConsent = $derived(
    appState.activeTab === 'chat' && !appState.hasValidConsent
  );
</script>

<a href="#main-content" class="skip-link">Skip to main content</a>

<!-- Screen-Reader Polite Status Announcer -->
<div class="sr-only" role="status" aria-live="polite" aria-atomic="true">
  {appState.statusAnnouncement}
</div>

<div class="app-frame">
  <Header />

  <main id="main-content" class="app-main" tabindex="-1">
    {#if appState.activeTab === 'chat'}
      <ChatWorkspace />
    {:else if appState.activeTab === 'wiki'}
      <WikiWorkspace />
    {:else}
      <ProfileWorkspace />
    {/if}
  </main>

  <footer class="app-footer no-print">
    <span>
      <strong>TriageKit</strong> · Educational visit-preparation toolkit, NOT medical advice or diagnosis.
      Emergency: <strong>911</strong> · Crisis: <strong>988</strong>.
    </span>
    <span class="footer-links">
      <button type="button" class="foot-btn" onclick={() => (appState.consentModalOpen = true)}>
        Review Consent &amp; BYOK Terms
      </button>
      <span aria-hidden="true">·</span>
      <span>Tier 2 Encyclopedia: Source: MedlinePlus, National Library of Medicine</span>
      <span aria-hidden="true">·</span>
      <span>Apache-2.0 License</span>
    </span>
  </footer>
</div>

{#if needsBlockingConsent}
  <ConsentModal blocking={true} />
{:else if appState.consentModalOpen}
  <ConsentModal blocking={false} onClose={() => (appState.consentModalOpen = false)} />
{/if}

{#if appState.settingsModalOpen}
  <SettingsModal onClose={() => (appState.settingsModalOpen = false)} />
{/if}

<style>
  .app-frame {
    min-height: 100dvh;
    display: flex;
    flex-direction: column;
  }

  .app-main {
    flex: 1;
    width: 100%;
    max-width: 1480px;
    margin: 0 auto;
    padding: 14px 16px;
    min-width: 0;
  }

  .app-footer {
    border-top: 1px solid var(--border-subtle);
    background: var(--bg-surface);
    padding: 10px 16px;
    font-size: 0.76rem;
    color: var(--text-muted);
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px 16px;
  }

  .footer-links {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }

  .foot-btn {
    border: none;
    background: transparent;
    padding: 0;
    color: var(--brand);
    font-weight: 700;
    text-decoration: underline;
    cursor: pointer;
    font-size: inherit;
  }
</style>
