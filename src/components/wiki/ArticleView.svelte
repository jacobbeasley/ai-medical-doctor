<script lang="ts">
  import { CATEGORY_META, getArticleById } from '../../lib/kb';
  import { CALCULATOR_LIST } from '../../lib/kb/calculators';
  import { appState } from '../../lib/stores/appState.svelte';
  import { sessionsStore } from '../../lib/stores/sessions.svelte';
  import type { MedicalArticle } from '../../lib/types/medical';

  interface Props {
    article: MedicalArticle;
    onSelectArticle: (id: string) => void;
  }

  let { article, onSelectArticle }: Props = $props();

  let catMeta = $derived(CATEGORY_META[article.category]);
  let relatedArticles = $derived(
    article.relatedIds
      .map((id) => getArticleById(id))
      .filter((a): a is MedicalArticle => Boolean(a))
  );
  let calcItems = $derived(
    (article.calculators ?? []).map((cid) => ({
      id: cid,
      label: CALCULATOR_LIST.find((c) => c.id === cid)?.shortName ?? cid
    }))
  );

  function resolveReferenceUrl(ref: string): string | null {
    const r = ref.toLowerCase();
    if (r.includes('medlineplus')) {
      const topic = ref.replace(/^.*medlineplus[:\s-]*/i, '').trim();
      return topic
        ? `https://vsearch.nlm.nih.gov/vivisimo/cgi-bin/query-meta?v%3Aproject=medlineplus&query=${encodeURIComponent(topic)}`
        : 'https://medlineplus.gov/';
    }
    if (r.includes('cdc')) return 'https://www.cdc.gov/';
    if (r.includes('who')) return 'https://www.who.int/';
    if (r.includes('aha') || r.includes('acc')) return 'https://www.heart.org/';
    if (r.includes('acog')) return 'https://www.acog.org/';
    if (r.includes('aap')) return 'https://www.aap.org/';
    if (r.includes('idsa')) return 'https://www.idsociety.org/';
    if (r.includes('ninds')) return 'https://www.ninds.nih.gov/';
    if (r.includes('fda')) return 'https://open.fda.gov/';
    if (r.includes('ahrq')) return 'https://www.ahrq.gov/';
    return null;
  }

  function startTriageOnArticle() {
    const fresh = sessionsStore.createSession(true);
    sessionsStore.patchTriageChart(fresh.id, {
      chiefComplaint: `Questions regarding ${article.title}`
    });
    appState.setTab('chat');
  }
</script>

<article class="monograph">
  <header class="mono-head">
    <div class="mono-badges">
      <span class="badge badge-brand">TIER 1 TRIAGE PROTOCOL</span>
      <span class="badge">{catMeta.shortLabel}</span>
      <span class="badge">Acuity: {article.acuityRange}</span>
      <span class="badge mono">ICD-10 Ref: {article.icd10Hint}</span>
    </div>

    <div class="title-row">
      <div>
        <h1>{article.title}</h1>
        {#if article.aliases.length > 0}
          <p class="aliases">Also called: {article.aliases.join(' · ')}</p>
        {/if}
      </div>

      <div class="title-actions">
        {#if article.medlinePlusId}
          <button
            type="button"
            class="btn btn-sm"
            onclick={() => appState.openMedlineTopic(article.medlinePlusId!, appState.cameFromChat)}
          >
            📚 Full NIH Guide →
          </button>
        {/if}
        <button type="button" class="btn btn-primary btn-sm" onclick={startTriageOnArticle}>
          💬 Discuss in Chat
        </button>
      </div>
    </div>

    <p class="summary">{article.summary}</p>
  </header>

  <!-- Red Flags Emergency Callout -->
  <section class="red-flag-box tier-1" aria-label="Red flag emergency signs">
    <h2>🚨 Red Flags — Call 911 or Go to Emergency Department Immediately</h2>
    <ul>
      {#each article.redFlags as rf}
        <li>{rf}</li>
      {/each}
    </ul>
  </section>

  <!-- Top-Down AAACN Care Escalation Ladder -->
  <section class="mono-section">
    <h2>Top-Down Care Escalation Ladder (AAACN Standard)</h2>
    <div class="ladder-grid">
      <div class="ladder-card tier-1">
        <h3>🚨 Tier 1 · Call 911</h3>
        <ul>
          {#each article.whenToSeekCare.emergency911 as item}
            <li>{item}</li>
          {/each}
        </ul>
      </div>
      <div class="ladder-card tier-2">
        <h3>⚠️ Tier 2 · ER Now</h3>
        <ul>
          {#each article.whenToSeekCare.emergencyDeptNow as item}
            <li>{item}</li>
          {/each}
        </ul>
      </div>
      <div class="ladder-card tier-3">
        <h3>⏱️ Tier 3 · Urgent Same-Day</h3>
        <ul>
          {#each article.whenToSeekCare.urgentSameDay as item}
            <li>{item}</li>
          {/each}
        </ul>
      </div>
      <div class="ladder-card tier-4">
        <h3>🩺 Tier 4 · Primary Care</h3>
        <ul>
          {#each article.whenToSeekCare.routinePrimaryCare as item}
            <li>{item}</li>
          {/each}
        </ul>
      </div>
      {#if article.whenToSeekCare.homeSelfCare?.length}
        <div class="ladder-card tier-5">
          <h3>🏠 Tier 5 · Home Care</h3>
          <ul>
            {#each article.whenToSeekCare.homeSelfCare as item}
              <li>{item}</li>
            {/each}
          </ul>
        </div>
      {/if}
    </div>
  </section>

  <!-- Symptoms & OLD CARTS Questions -->
  <div class="two-col">
    <section class="sub-card">
      <h2>Clinical Presentation</h2>
      <div class="tag-group-label">Primary Symptoms</div>
      <div class="tag-row">
        {#each article.primarySymptoms as sym}
          <span class="badge badge-brand">{sym}</span>
        {/each}
      </div>
      <div class="tag-group-label">Associated Symptoms</div>
      <div class="tag-row">
        {#each article.associatedSymptoms as sym}
          <span class="badge">{sym}</span>
        {/each}
      </div>
    </section>

    <section class="sub-card">
      <h2>Key Triage Questions (OLD CARTS)</h2>
      <ul class="bullet-list">
        {#each article.historyQuestions as q}
          <li>{q}</li>
        {/each}
      </ul>
    </section>
  </div>

  <!-- Differential Diagnoses (Cross-Linked) -->
  <section class="mono-section">
    <h2>Differential Considerations (Topics Clinicians Distinguish)</h2>
    <div class="diff-grid">
      {#each article.differentialDiagnoses as diff}
        <button
          type="button"
          class="diff-card"
          onclick={() => onSelectArticle(diff.articleId)}
        >
          <div class="diff-top">
            <strong>📖 {diff.label}</strong>
            {#if diff.mustNotMiss}
              <span class="badge tier-1">Must-Not-Miss</span>
            {/if}
          </div>
          <p>{diff.distinguishingClue}</p>
        </button>
      {/each}
    </div>
  </section>

  <!-- Self-Care & Contraindications -->
  <div class="two-col">
    <section class="sub-card">
      <h2>Evidence-Based Supportive Care</h2>
      <ul class="bullet-list">
        {#each article.selfCareAndManagement as sc}
          <li>{sc}</li>
        {/each}
      </ul>
    </section>

    <section class="sub-card caution-card">
      <h2>Important Cautions &amp; What NOT to Do</h2>
      <ul class="bullet-list">
        {#each article.contraindicationsAndCautions as c}
          <li>{c}</li>
        {/each}
      </ul>
    </section>
  </div>

  <!-- Causes & Atypical Presentations (Tier B Depth) -->
  {#if article.causes?.length || article.atypicalPresentations?.length}
    <div class="two-col">
      {#if article.causes?.length}
        <section class="sub-card">
          <h2>Causes &amp; Underlying Mechanisms</h2>
          <ul class="bullet-list">
            {#each article.causes as c}
              <li>{c}</li>
            {/each}
          </ul>
        </section>
      {/if}

      {#if article.atypicalPresentations?.length}
        <section class="sub-card">
          <h2>Atypical Presentations (Age, Sex &amp; Risk Groups)</h2>
          <ul class="bullet-list">
            {#each article.atypicalPresentations as ap}
              <li>{ap}</li>
            {/each}
          </ul>
        </section>
      {/if}
    </div>
  {/if}

  <!-- Clinical Treatments & Complications / Outlook (Tier B Depth) -->
  {#if article.clinicalTreatments?.length || article.complicationsAndOutlook?.length}
    <div class="two-col">
      {#if article.clinicalTreatments?.length}
        <section class="sub-card">
          <h2>Typical Clinical Treatments (What Clinicians Discuss)</h2>
          <ul class="bullet-list">
            {#each article.clinicalTreatments as tx}
              <li>{tx}</li>
            {/each}
          </ul>
        </section>
      {/if}

      {#if article.complicationsAndOutlook?.length}
        <section class="sub-card">
          <h2>Complications &amp; Expected Outlook</h2>
          <ul class="bullet-list">
            {#each article.complicationsAndOutlook as comp}
              <li>{comp}</li>
            {/each}
          </ul>
        </section>
      {/if}
    </div>
  {/if}

  <!-- Prevention & Risk Reduction -->
  {#if article.prevention?.length}
    <section class="sub-card">
      <h2>Prevention &amp; Long-Term Risk Reduction</h2>
      <ul class="bullet-list">
        {#each article.prevention as prev}
          <li>{prev}</li>
        {/each}
      </ul>
    </section>
  {/if}

  <!-- Risk Factors, Workup & Clinical Pearls -->
  <div class="two-col">
    <section class="sub-card">
      <h2>Risk Factors &amp; Typical Clinician Evaluation</h2>
      <div class="tag-group-label">Risk Factors</div>
      <ul class="bullet-list">
        {#each article.riskFactors as rf}
          <li>{rf}</li>
        {/each}
      </ul>
      <div class="tag-group-label">Typical Evaluation / Workup</div>
      <ul class="bullet-list">
        {#each article.diagnosticWorkup as dw}
          <li>{dw}</li>
        {/each}
      </ul>
    </section>

    <section class="sub-card">
      <h2>Clinical Triage Pearls &amp; Calculators</h2>
      <ul class="bullet-list">
        {#each article.clinicalPearls as pearl}
          <li>{pearl}</li>
        {/each}
      </ul>

      {#if calcItems.length > 0}
        <div class="tag-group-label">Relevant Deterministic Calculators</div>
        <div class="tag-row">
          {#each calcItems as citem}
            <button
              type="button"
              class="btn btn-sm"
              onclick={() => appState.openWikiCalculator(citem.id, appState.cameFromChat)}
            >
              🧮 {citem.label}
            </button>
          {/each}
        </div>
      {/if}
    </section>
  </div>

  <!-- Related Cross-Links & References -->
  <footer class="mono-foot">
    {#if relatedArticles.length > 0}
      <div>
        <div class="tag-group-label">Related Wiki Protocols</div>
        <div class="tag-row">
          {#each relatedArticles as rel}
            <button type="button" class="btn btn-sm" onclick={() => onSelectArticle(rel.id)}>
              📖 {rel.title}
            </button>
          {/each}
        </div>
      </div>
    {/if}

    <div class="refs">
      <strong>Guideline References:</strong>
      {#each article.references as ref, i}
        {#if i > 0} · {/if}
        {#if resolveReferenceUrl(ref)}
          <a href={resolveReferenceUrl(ref)} target="_blank" rel="noopener noreferrer">{ref} ↗</a>
        {:else}
          <span>{ref}</span>
        {/if}
      {/each}
    </div>
  </footer>
</article>

<style>
  .monograph {
    display: flex;
    flex-direction: column;
    gap: 18px;
  }

  .mono-head {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding-bottom: 14px;
    border-bottom: 1px solid var(--border-subtle);
  }

  .mono-badges {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .mono {
    font-family: var(--font-mono);
  }

  .title-row {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
  }

  .title-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  h1 {
    margin: 0;
    font-family: var(--font-serif);
    font-size: 1.55rem;
    line-height: 1.25;
  }

  h2 {
    margin: 0 0 8px;
    font-size: 0.96rem;
    font-weight: 800;
  }

  h3 {
    margin: 0 0 6px;
    font-size: 0.84rem;
    font-weight: 800;
  }

  .aliases {
    margin: 4px 0 0;
    font-size: 0.82rem;
    color: var(--text-muted);
  }

  .summary {
    margin: 0;
    font-size: 0.95rem;
    line-height: 1.6;
    color: var(--text-secondary);
  }

  .red-flag-box {
    border: 2px solid;
    border-radius: var(--radius-lg);
    padding: 14px 16px;
  }

  .red-flag-box h2 {
    font-size: 0.9rem;
    margin-bottom: 8px;
  }

  .red-flag-box ul {
    margin: 0;
    padding-left: 1.25rem;
    font-size: 0.88rem;
    display: flex;
    flex-direction: column;
    gap: 5px;
  }

  .ladder-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
    gap: 10px;
  }

  .ladder-card {
    border: 1px solid;
    border-radius: var(--radius-md);
    padding: 11px 12px;
    font-size: 0.82rem;
  }

  .ladder-card ul {
    margin: 0;
    padding-left: 1.15rem;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .two-col {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 14px;
  }

  @media (max-width: 780px) {
    .two-col {
      grid-template-columns: 1fr;
    }
  }

  .sub-card {
    padding: 14px;
    border-radius: var(--radius-md);
    background: var(--bg-subtle);
    border: 1px solid var(--border-subtle);
  }

  .caution-card {
    border-color: var(--tier2-border);
  }

  .tag-group-label {
    font-size: 0.74rem;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--text-muted);
    margin: 10px 0 6px;
  }

  .tag-group-label:first-of-type {
    margin-top: 2px;
  }

  .tag-row {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .bullet-list {
    margin: 0;
    padding-left: 1.2rem;
    font-size: 0.86rem;
    line-height: 1.5;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .diff-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
    gap: 10px;
  }

  .diff-card {
    text-align: left;
    padding: 11px 12px;
    border-radius: var(--radius-md);
    border: 1px solid var(--border-subtle);
    background: var(--bg-subtle);
    cursor: pointer;
    display: flex;
    flex-direction: column;
    gap: 5px;
  }

  .diff-card:hover {
    border-color: var(--brand);
    background: var(--brand-soft);
  }

  .diff-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
    font-size: 0.86rem;
  }

  .diff-card p {
    margin: 0;
    font-size: 0.8rem;
    color: var(--text-muted);
  }

  .mono-foot {
    padding-top: 14px;
    border-top: 1px solid var(--border-subtle);
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .mono-foot .tag-row .btn {
    text-align: left;
    justify-content: flex-start;
  }

  .refs {
    font-size: 0.78rem;
    color: var(--text-muted);
  }
</style>
