<script lang="ts">
  import { appState } from '../../lib/stores/appState.svelte';
  import type { RedFlagAlert } from '../../lib/types/medical';
  import { TIER_META } from '../../lib/utils/exportHandoff';

  interface Props {
    alerts: RedFlagAlert[];
  }

  let { alerts }: Props = $props();

  let topAlert = $derived(
    alerts.length > 0
      ? [...alerts].sort((a, b) => a.tier - b.tier)[0]
      : null
  );

  let topMeta = $derived(topAlert ? TIER_META[topAlert.tier] : null);
</script>

{#if topAlert && topMeta}
  <div
    class="em-banner {topMeta.cssClass}"
    role="alert"
    aria-live="assertive"
    aria-atomic="true"
  >
    <div class="em-content">
      <div class="em-top">
        <span class="em-badge">{topMeta.icon} {topMeta.label.toUpperCase()}</span>
        <span class="em-source">
          {topAlert.source === 'deterministic_prescreen'
            ? 'Local deterministic safety engine (independent of your AI)'
            : 'Clinical red-flag check'}
        </span>
      </div>
      <div class="em-title">{topAlert.title}</div>
      <p class="em-action">{topAlert.immediateAction}</p>
      {#if alerts.length > 1}
        <ul class="em-extra">
          {#each [...alerts].sort((a, b) => a.tier - b.tier).slice(1) as extra}
            <li><strong>[Tier {extra.tier}]</strong> {extra.title} — {extra.reason}</li>
          {/each}
        </ul>
      {/if}
    </div>

    {#if topAlert.kbArticleId}
      <button
        type="button"
        class="btn btn-sm"
        onclick={() => appState.openWikiArticle(topAlert.kbArticleId!, true)}
      >
        Open Red-Flag Protocol →
      </button>
    {/if}
  </div>
{/if}

<style>
  .em-banner {
    border: 2px solid;
    border-radius: var(--radius-lg);
    padding: 12px 14px;
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    justify-content: space-between;
    gap: 10px;
  }

  .em-content {
    flex: 1;
    min-width: 220px;
    display: flex;
    flex-direction: column;
    gap: 5px;
  }

  .em-top {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }

  .em-badge {
    font-size: 0.74rem;
    font-weight: 800;
    letter-spacing: 0.03em;
  }

  .em-source {
    font-size: 0.73rem;
    opacity: 0.85;
  }

  .em-title {
    font-size: 0.96rem;
    font-weight: 800;
  }

  .em-action {
    margin: 0;
    font-size: 0.86rem;
    line-height: 1.45;
  }

  .em-extra {
    margin: 4px 0 0;
    padding-left: 1.15rem;
    font-size: 0.8rem;
  }
</style>
