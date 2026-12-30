<script lang="ts">
  import { CLINICAL_SKILLS } from '../../lib/kb/skills';
</script>

<div class="skills-wrap">
  <header class="skills-head">
    <h1>AAACN Telehealth Nursing Triage Skills ({CLINICAL_SKILLS.length})</h1>
    <p>
      Transparent view of the exact progressive-disclosure playbooks TriageKit’s AI loads via
      <code>load_clinical_skill</code> during systematic triage — grounded in AAACN telehealth
      nursing standards, WHO/ICRC IITT triggers, and AHRQ TeamSTEPPS SBAR.
    </p>
  </header>

  <div class="skills-grid">
    {#each CLINICAL_SKILLS as skill, idx}
      <article class="skill-card">
        <div class="skill-top">
          <span class="badge badge-brand">ADPIE: {skill.phase.toUpperCase()}</span>
          <span class="mono-id">{idx + 1}. {skill.id}</span>
        </div>

        <h2>{skill.title}</h2>
        <p class="std-ref">{skill.standardRef}</p>
        <p class="summary">{skill.summary}</p>

        <div class="when-box">
          <strong>When loaded:</strong> {skill.whenToLoad}
        </div>

        <details open={idx < 2}>
          <summary>Protocol Checklist ({skill.checklist.length} steps) &amp; Pitfalls</summary>
          <div class="detail-inner">
            <ul class="check-ul">
              {#each skill.checklist as step}
                <li>{step}</li>
              {/each}
            </ul>

            <div class="sub-head">Pitfalls to Avoid</div>
            <ul class="pitfall-ul">
              {#each skill.pitfallsToAvoid as pit}
                <li>{pit}</li>
              {/each}
            </ul>

            <div class="exit-box">
              <strong>Exit Criteria:</strong> {skill.exitCriteria}
            </div>
          </div>
        </details>
      </article>
    {/each}
  </div>
</div>

<style>
  .skills-wrap {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .skills-head h1 {
    margin: 0 0 6px;
    font-family: var(--font-serif);
    font-size: 1.45rem;
  }

  .skills-head p {
    margin: 0;
    font-size: 0.9rem;
    color: var(--text-secondary);
  }

  .skills-head code {
    font-family: var(--font-mono);
    font-size: 0.84rem;
    background: var(--bg-subtle);
    padding: 1px 5px;
    border-radius: 4px;
  }

  .skills-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 14px;
  }

  .skill-card {
    padding: 15px;
    border-radius: var(--radius-lg);
    background: var(--bg-subtle);
    border: 1px solid var(--border-subtle);
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .skill-top {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .mono-id {
    font-family: var(--font-mono);
    font-size: 0.76rem;
    color: var(--text-muted);
    font-weight: 700;
  }

  .skill-card h2 {
    margin: 0;
    font-size: 1.02rem;
  }

  .std-ref {
    margin: 0;
    font-size: 0.76rem;
    color: var(--brand);
    font-weight: 700;
  }

  .summary {
    margin: 0;
    font-size: 0.86rem;
    color: var(--text-secondary);
  }

  .when-box,
  .exit-box {
    padding: 8px 10px;
    border-radius: var(--radius-sm);
    background: var(--bg-surface);
    border: 1px solid var(--border-subtle);
    font-size: 0.8rem;
  }

  details summary {
    cursor: pointer;
    font-size: 0.82rem;
    font-weight: 700;
    color: var(--brand);
    padding: 4px 0;
  }

  .detail-inner {
    padding-top: 6px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .check-ul,
  .pitfall-ul {
    margin: 0;
    padding-left: 1.15rem;
    font-size: 0.82rem;
    line-height: 1.48;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .sub-head {
    font-size: 0.74rem;
    font-weight: 800;
    text-transform: uppercase;
    color: var(--tier2-text);
  }
</style>
