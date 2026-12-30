<script lang="ts">
  import { CALCULATOR_LIST, runClinicalCalculator } from '../../lib/kb/calculators';
  import { appState } from '../../lib/stores/appState.svelte';
  import type { CalculatorId } from '../../lib/types/medical';

  let activeCalc = $state<CalculatorId>((appState.selectedCalculatorId as CalculatorId) || 'centor');

  $effect(() => {
    if (
      appState.selectedCalculatorId &&
      CALCULATOR_LIST.some((c) => c.id === appState.selectedCalculatorId)
    ) {
      activeCalc = appState.selectedCalculatorId as CalculatorId;
    }
  });

  // Reactive input state per calculator
  let centor = $state({
    fever_over_38c: true,
    absence_of_cough: true,
    anterior_cervical_adenopathy: true,
    tonsillar_swelling_or_exudate: false,
    age_years: 30
  });

  let crb65 = $state({
    confusion: false,
    rr: 18,
    sbp: 120,
    dbp: 76,
    age_years: 40
  });

  let wellsDvt = $state({
    active_cancer: false,
    paralysis_or_cast: false,
    bedridden_or_surgery: false,
    deep_vein_tenderness: true,
    entire_leg_swollen: false,
    calf_swelling_gt_3cm: true,
    pitting_edema: false,
    collateral_superficial_veins: false,
    previous_dvt: false,
    alternative_diagnosis_likely: false
  });

  let wellsPe = $state({
    dvt_signs: false,
    pe_most_likely: false,
    hr: 92,
    immobilization_or_surgery: false,
    previous_dvt_pe: false,
    hemoptysis: false,
    malignancy: false
  });

  let perc = $state({
    age_years: 34,
    hr: 82,
    spo2: 98,
    unilateral_leg_swelling: false,
    hemoptysis: false,
    recent_surgery_or_trauma: false,
    prior_pe_or_dvt: false,
    estrogen_use: false
  });

  let qsofa = $state({
    rr: 18,
    altered_mentation: false,
    sbp: 118
  });

  let befast = $state({
    balance: false,
    eyes: false,
    face: false,
    arm: false,
    speech: false
  });

  let vitals = $state({
    age_years: 34,
    tempF: 98.6,
    hr: 76,
    sbp: 120,
    dbp: 78,
    rr: 16,
    spo2: 98
  });

  let dehydration = $state({
    dry_mouth: false,
    dark_or_decreased_urine: false,
    dizziness_standing: false,
    sunken_eyes_or_no_tears: false,
    no_urine_over_8_12h: false,
    unable_to_keep_fluids_down: false,
    lethargy_or_confusion: false
  });

  let alvarado = $state({
    migration_to_rlq: true,
    anorexia: true,
    nausea_or_vomiting: false,
    rlq_tenderness: true,
    rebound_pain: false,
    elevated_temp_over_37_3c: true,
    leukocytosis: false,
    left_shift_neutrophils: false
  });

  let ottawa = $state({
    joint: 'ankle',
    age_years: 30,
    malleolar_bone_tenderness: false,
    midfoot_navicular_or_5th_mt_tenderness: false,
    unable_to_bear_weight_4_steps: false,
    isolated_patella_tenderness: false,
    fibular_head_tenderness: false,
    unable_to_flex_knee_90: false
  });

  let peds = $state({
    age_months: 18,
    tempF: 101.2,
    hr: 128,
    rr: 30,
    spo2: 98,
    retractions_or_stridor_at_rest: false,
    lethargy_or_poor_perfusion: false
  });

  let currentParams = $derived.by<Record<string, unknown>>(() => {
    switch (activeCalc) {
      case 'centor':
        return { ...centor };
      case 'crb65':
        return { ...crb65 };
      case 'wells_dvt':
        return { ...wellsDvt };
      case 'wells_pe':
        return { ...wellsPe };
      case 'perc':
        return { ...perc };
      case 'qsofa':
        return { ...qsofa };
      case 'befast':
        return { ...befast };
      case 'vitals_check':
        return { ...vitals };
      case 'dehydration':
        return { ...dehydration };
      case 'alvarado':
        return { ...alvarado };
      case 'ottawa_ankle_knee':
        return { ...ottawa };
      case 'peds_vitals_fever':
        return { ...peds };
    }
  });

  let result = $derived(runClinicalCalculator(activeCalc, currentParams));
  let activeMeta = $derived(CALCULATOR_LIST.find((c) => c.id === activeCalc)!);
</script>

<div class="calc-wrap">
  <header class="calc-head">
    <h1>Interactive Deterministic Clinical Calculators ({CALCULATOR_LIST.length})</h1>
    <p>
      Powered by the exact same deterministic TypeScript functions the AI calls via
      <code>run_clinical_calculator</code> — zero hallucinated math.
    </p>
  </header>

  <div class="calc-pills" role="tablist" aria-label="Clinical calculators">
    {#each CALCULATOR_LIST as item}
      <button
        type="button"
        role="tab"
        aria-selected={activeCalc === item.id}
        class={['btn btn-sm', activeCalc === item.id && 'btn-primary']}
        onclick={() => {
          activeCalc = item.id;
          appState.selectedCalculatorId = item.id;
        }}
      >
        {item.shortName}
      </button>
    {/each}
  </div>

  <div class="calc-grid">
    <!-- Input Form -->
    <div class="calc-inputs">
      <h2>{activeMeta.name}</h2>
      <p class="purpose">{activeMeta.purpose}</p>

      {#if activeCalc === 'centor'}
        <label class="chk"><input type="checkbox" bind:checked={centor.fever_over_38c} /> Temperature &gt; 38°C (100.4°F) (+1)</label>
        <label class="chk"><input type="checkbox" bind:checked={centor.absence_of_cough} /> Absence of cough (+1)</label>
        <label class="chk"><input type="checkbox" bind:checked={centor.anterior_cervical_adenopathy} /> Swollen, tender anterior cervical nodes (+1)</label>
        <label class="chk"><input type="checkbox" bind:checked={centor.tonsillar_swelling_or_exudate} /> Tonsillar swelling or exudates (+1)</label>
        <div class="num-field">
          <label class="field-label" for="c-age">Patient Age (years: 3–14 = +1, 15–44 = 0, ≥45 = -1)</label>
          <input id="c-age" type="number" min="1" max="110" class="field-input" bind:value={centor.age_years} />
        </div>
      {:else if activeCalc === 'crb65'}
        <label class="chk"><input type="checkbox" bind:checked={crb65.confusion} /> New confusion / disorientation (+1)</label>
        <div class="num-row">
          <div><label class="field-label" for="crb-rr">Respiratory Rate (/min, ≥30 = +1)</label><input id="crb-rr" type="number" class="field-input" bind:value={crb65.rr} /></div>
          <div><label class="field-label" for="crb-age">Age (years, ≥65 = +1)</label><input id="crb-age" type="number" class="field-input" bind:value={crb65.age_years} /></div>
        </div>
        <div class="num-row">
          <div><label class="field-label" for="crb-sbp">Systolic BP (&lt;90 = +1)</label><input id="crb-sbp" type="number" class="field-input" bind:value={crb65.sbp} /></div>
          <div><label class="field-label" for="crb-dbp">Diastolic BP (≤60 = +1)</label><input id="crb-dbp" type="number" class="field-input" bind:value={crb65.dbp} /></div>
        </div>
      {:else if activeCalc === 'wells_dvt'}
        <label class="chk"><input type="checkbox" bind:checked={wellsDvt.active_cancer} /> Active cancer (+1)</label>
        <label class="chk"><input type="checkbox" bind:checked={wellsDvt.paralysis_or_cast} /> Paralysis or recent leg cast/immobilization (+1)</label>
        <label class="chk"><input type="checkbox" bind:checked={wellsDvt.bedridden_or_surgery} /> Bedridden &gt;3d or major surgery in past 12 wks (+1)</label>
        <label class="chk"><input type="checkbox" bind:checked={wellsDvt.deep_vein_tenderness} /> Localized tenderness along deep veins (+1)</label>
        <label class="chk"><input type="checkbox" bind:checked={wellsDvt.entire_leg_swollen} /> Entire leg swollen (+1)</label>
        <label class="chk"><input type="checkbox" bind:checked={wellsDvt.calf_swelling_gt_3cm} /> Calf swelling &gt;3 cm larger than other side (+1)</label>
        <label class="chk"><input type="checkbox" bind:checked={wellsDvt.pitting_edema} /> Pitting edema in symptomatic leg (+1)</label>
        <label class="chk"><input type="checkbox" bind:checked={wellsDvt.collateral_superficial_veins} /> Collateral superficial veins (+1)</label>
        <label class="chk"><input type="checkbox" bind:checked={wellsDvt.previous_dvt} /> Previously documented DVT (+1)</label>
        <label class="chk"><input type="checkbox" bind:checked={wellsDvt.alternative_diagnosis_likely} /> Alternative diagnosis at least as likely (-2)</label>
      {:else if activeCalc === 'wells_pe'}
        <label class="chk"><input type="checkbox" bind:checked={wellsPe.dvt_signs} /> Clinical signs/symptoms of DVT (+3)</label>
        <label class="chk"><input type="checkbox" bind:checked={wellsPe.pe_most_likely} /> PE is #1 or equally likely diagnosis (+3)</label>
        <div class="num-field"><label class="field-label" for="wpe-hr">Heart Rate (bpm, &gt;100 = +1.5)</label><input id="wpe-hr" type="number" class="field-input" bind:value={wellsPe.hr} /></div>
        <label class="chk"><input type="checkbox" bind:checked={wellsPe.immobilization_or_surgery} /> Immobilization ≥3d or surgery past 4 wks (+1.5)</label>
        <label class="chk"><input type="checkbox" bind:checked={wellsPe.previous_dvt_pe} /> Previous DVT or PE (+1.5)</label>
        <label class="chk"><input type="checkbox" bind:checked={wellsPe.hemoptysis} /> Coughing up blood / hemoptysis (+1)</label>
        <label class="chk"><input type="checkbox" bind:checked={wellsPe.malignancy} /> Active cancer (+1)</label>
      {:else if activeCalc === 'perc'}
        <div class="num-row">
          <div><label class="field-label" for="perc-age">Age (≥50 positive)</label><input id="perc-age" type="number" class="field-input" bind:value={perc.age_years} /></div>
          <div><label class="field-label" for="perc-hr">Heart Rate (≥100 positive)</label><input id="perc-hr" type="number" class="field-input" bind:value={perc.hr} /></div>
          <div><label class="field-label" for="perc-spo2">SpO2 % (&lt;95 positive)</label><input id="perc-spo2" type="number" class="field-input" bind:value={perc.spo2} /></div>
        </div>
        <label class="chk"><input type="checkbox" bind:checked={perc.unilateral_leg_swelling} /> Unilateral leg swelling</label>
        <label class="chk"><input type="checkbox" bind:checked={perc.hemoptysis} /> Hemoptysis (coughing blood)</label>
        <label class="chk"><input type="checkbox" bind:checked={perc.recent_surgery_or_trauma} /> Recent surgery / trauma (past 4 weeks)</label>
        <label class="chk"><input type="checkbox" bind:checked={perc.prior_pe_or_dvt} /> Prior PE or DVT</label>
        <label class="chk"><input type="checkbox" bind:checked={perc.estrogen_use} /> Estrogen / hormone therapy</label>
      {:else if activeCalc === 'qsofa'}
        <div class="num-row">
          <div><label class="field-label" for="qs-rr">Respiratory Rate (/min, ≥22 = +1)</label><input id="qs-rr" type="number" class="field-input" bind:value={qsofa.rr} /></div>
          <div><label class="field-label" for="qs-sbp">Systolic BP (≤100 = +1)</label><input id="qs-sbp" type="number" class="field-input" bind:value={qsofa.sbp} /></div>
        </div>
        <label class="chk"><input type="checkbox" bind:checked={qsofa.altered_mentation} /> Altered mental status / confusion (+1)</label>
      {:else if activeCalc === 'befast'}
        <label class="chk"><input type="checkbox" bind:checked={befast.balance} /> <strong>B</strong> — Sudden loss of balance or walking</label>
        <label class="chk"><input type="checkbox" bind:checked={befast.eyes} /> <strong>E</strong> — Sudden vision loss or double vision</label>
        <label class="chk"><input type="checkbox" bind:checked={befast.face} /> <strong>F</strong> — Facial droop or uneven smile</label>
        <label class="chk"><input type="checkbox" bind:checked={befast.arm} /> <strong>A</strong> — Arm/leg weakness, numbness, or drift</label>
        <label class="chk"><input type="checkbox" bind:checked={befast.speech} /> <strong>S</strong> — Slurred, garbled, or confused speech</label>
      {:else if activeCalc === 'vitals_check'}
        <div class="num-row">
          <div><label class="field-label" for="vc-age">Age (yrs)</label><input id="vc-age" type="number" step="0.1" class="field-input" bind:value={vitals.age_years} /></div>
          <div><label class="field-label" for="vc-temp">Temp (°F)</label><input id="vc-temp" type="number" step="0.1" class="field-input" bind:value={vitals.tempF} /></div>
          <div><label class="field-label" for="vc-hr">HR (bpm)</label><input id="vc-hr" type="number" class="field-input" bind:value={vitals.hr} /></div>
        </div>
        <div class="num-row">
          <div><label class="field-label" for="vc-sbp">Systolic BP</label><input id="vc-sbp" type="number" class="field-input" bind:value={vitals.sbp} /></div>
          <div><label class="field-label" for="vc-dbp">Diastolic BP</label><input id="vc-dbp" type="number" class="field-input" bind:value={vitals.dbp} /></div>
          <div><label class="field-label" for="vc-rr">Resp Rate</label><input id="vc-rr" type="number" class="field-input" bind:value={vitals.rr} /></div>
          <div><label class="field-label" for="vc-spo2">SpO2 (%)</label><input id="vc-spo2" type="number" class="field-input" bind:value={vitals.spo2} /></div>
        </div>
      {:else if activeCalc === 'dehydration'}
        <label class="chk"><input type="checkbox" bind:checked={dehydration.dry_mouth} /> Dry mouth / sticky tongue (+1)</label>
        <label class="chk"><input type="checkbox" bind:checked={dehydration.dark_or_decreased_urine} /> Dark concentrated urine or fewer wet diapers (+1)</label>
        <label class="chk"><input type="checkbox" bind:checked={dehydration.dizziness_standing} /> Dizziness on standing (+2)</label>
        <label class="chk"><input type="checkbox" bind:checked={dehydration.sunken_eyes_or_no_tears} /> Sunken eyes or crying with few/no tears (+2)</label>
        <label class="chk"><input type="checkbox" bind:checked={dehydration.no_urine_over_8_12h} /> No urination &gt;8–12 hours (+3)</label>
        <label class="chk"><input type="checkbox" bind:checked={dehydration.unable_to_keep_fluids_down} /> Unable to keep small sips down (+3)</label>
        <label class="chk"><input type="checkbox" bind:checked={dehydration.lethargy_or_confusion} /> Confusion, extreme drowsiness, or limpness (+4)</label>
      {:else if activeCalc === 'alvarado'}
        <label class="chk"><input type="checkbox" bind:checked={alvarado.migration_to_rlq} /> Pain migrated from belly button to right lower abdomen (+1)</label>
        <label class="chk"><input type="checkbox" bind:checked={alvarado.anorexia} /> Loss of appetite / anorexia (+1)</label>
        <label class="chk"><input type="checkbox" bind:checked={alvarado.nausea_or_vomiting} /> Nausea or vomiting (+1)</label>
        <label class="chk"><input type="checkbox" bind:checked={alvarado.rlq_tenderness} /> Right lower quadrant tenderness / cough pain (+2)</label>
        <label class="chk"><input type="checkbox" bind:checked={alvarado.rebound_pain} /> Rebound tenderness (+1)</label>
        <label class="chk"><input type="checkbox" bind:checked={alvarado.elevated_temp_over_37_3c} /> Elevated temp &ge; 99.1°F / 37.3°C (+1)</label>
        <label class="chk"><input type="checkbox" bind:checked={alvarado.leukocytosis} /> Lab WBC &gt; 10 K/uL if known (+2)</label>
        <label class="chk"><input type="checkbox" bind:checked={alvarado.left_shift_neutrophils} /> Lab neutrophils &gt; 75% if known (+1)</label>
      {:else if activeCalc === 'ottawa_ankle_knee'}
        <div class="num-row">
          <div>
            <label class="field-label" for="ot-joint">Injured Joint</label>
            <select id="ot-joint" class="field-select" bind:value={ottawa.joint}>
              <option value="ankle">Ankle / Midfoot</option>
              <option value="knee">Knee</option>
            </select>
          </div>
          {#if ottawa.joint === 'knee'}
            <div>
              <label class="field-label" for="ot-age">Age (yrs)</label>
              <input id="ot-age" type="number" class="field-input" bind:value={ottawa.age_years} />
            </div>
          {/if}
        </div>
        {#if ottawa.joint === 'ankle'}
          <label class="chk"><input type="checkbox" bind:checked={ottawa.malleolar_bone_tenderness} /> Bone tenderness at posterior edge/tip of lateral or medial malleolus</label>
          <label class="chk"><input type="checkbox" bind:checked={ottawa.midfoot_navicular_or_5th_mt_tenderness} /> Bone tenderness at base of 5th metatarsal or navicular</label>
          <label class="chk"><input type="checkbox" bind:checked={ottawa.unable_to_bear_weight_4_steps} /> Unable to bear weight for 4 steps</label>
        {:else}
          <label class="chk"><input type="checkbox" bind:checked={ottawa.isolated_patella_tenderness} /> Isolated tenderness of patella (kneecap)</label>
          <label class="chk"><input type="checkbox" bind:checked={ottawa.fibular_head_tenderness} /> Tenderness at head of fibula</label>
          <label class="chk"><input type="checkbox" bind:checked={ottawa.unable_to_flex_knee_90} /> Unable to flex knee to 90°</label>
          <label class="chk"><input type="checkbox" bind:checked={ottawa.unable_to_bear_weight_4_steps} /> Unable to bear weight for 4 steps</label>
        {/if}
      {:else if activeCalc === 'peds_vitals_fever'}
        <div class="num-row">
          <div><label class="field-label" for="pv-age">Age (months)</label><input id="pv-age" type="number" step="0.5" class="field-input" bind:value={peds.age_months} /></div>
          <div><label class="field-label" for="pv-temp">Temp (°F)</label><input id="pv-temp" type="number" step="0.1" class="field-input" bind:value={peds.tempF} /></div>
          <div><label class="field-label" for="pv-hr">HR (bpm)</label><input id="pv-hr" type="number" class="field-input" bind:value={peds.hr} /></div>
        </div>
        <div class="num-row">
          <div><label class="field-label" for="pv-rr">Resp Rate (/min)</label><input id="pv-rr" type="number" class="field-input" bind:value={peds.rr} /></div>
          <div><label class="field-label" for="pv-spo2">SpO2 (%)</label><input id="pv-spo2" type="number" class="field-input" bind:value={peds.spo2} /></div>
        </div>
        <label class="chk"><input type="checkbox" bind:checked={peds.retractions_or_stridor_at_rest} /> Stridor at rest or visible rib/neck retractions</label>
        <label class="chk"><input type="checkbox" bind:checked={peds.lethargy_or_poor_perfusion} /> Extreme lethargy, limpness, or mottled perfusion</label>
      {/if}
    </div>

    <!-- Live Result Card -->
    <div
      class={[
        'calc-result',
        result.riskLevel === 'critical' && 'tier-1',
        result.riskLevel === 'high' && 'tier-2',
        result.riskLevel === 'moderate' && 'tier-3',
        result.riskLevel === 'low' && 'tier-5'
      ]}
      role="status"
      aria-live="polite"
    >
      <div class="res-top">
        <span class="res-label">CALCULATED SCORE</span>
        <span class="badge">{result.riskLevel.toUpperCase()} RISK</span>
      </div>
      <div class="res-score">
        {result.score}{#if typeof result.score === 'number' && result.maxScore}<span class="res-max"> / {result.maxScore}</span>{/if}
      </div>
      <p class="res-interp"><strong>{result.interpretation}</strong></p>
      <p class="res-action">{result.recommendedAction}</p>

      <div class="res-breakdown">
        <div class="bd-title">Criteria Breakdown</div>
        <ul>
          {#each result.breakdown as b}
            <li>{b}</li>
          {/each}
        </ul>
      </div>

      <div class="res-foot">
        <button
          type="button"
          class="btn btn-sm"
          onclick={() => appState.openWikiArticle(activeMeta.relatedArticleId, appState.cameFromChat)}
        >
          📖 Read Related Triage Protocol →
        </button>
        <p class="disc">{result.disclaimer}</p>
      </div>
    </div>
  </div>
</div>

<style>
  .calc-wrap {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }

  .calc-head h1 {
    margin: 0 0 6px;
    font-family: var(--font-serif);
    font-size: 1.45rem;
  }

  .calc-head p {
    margin: 0;
    font-size: 0.88rem;
    color: var(--text-secondary);
  }

  .calc-head code {
    font-family: var(--font-mono);
    background: var(--bg-subtle);
    padding: 1px 5px;
    border-radius: 4px;
  }

  .calc-pills {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .calc-grid {
    display: grid;
    grid-template-columns: 1.15fr 1fr;
    gap: 16px;
    align-items: start;
  }

  @media (max-width: 840px) {
    .calc-grid {
      grid-template-columns: 1fr;
    }
  }

  .calc-inputs {
    padding: 16px;
    border-radius: var(--radius-lg);
    background: var(--bg-subtle);
    border: 1px solid var(--border-subtle);
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .calc-inputs h2 {
    margin: 0;
    font-size: 1.05rem;
  }

  .purpose {
    margin: 0 0 4px;
    font-size: 0.82rem;
    color: var(--text-muted);
  }

  .chk {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 0.86rem;
    cursor: pointer;
    padding: 6px 8px;
    border-radius: var(--radius-sm);
    background: var(--bg-surface);
    border: 1px solid var(--border-subtle);
  }

  .chk input {
    width: 18px;
    height: 18px;
    min-width: 18px;
    accent-color: var(--brand);
  }

  .num-row {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
    gap: 8px;
  }

  .calc-result {
    border: 2px solid;
    border-radius: var(--radius-lg);
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .res-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .res-label {
    font-size: 0.72rem;
    font-weight: 800;
    letter-spacing: 0.05em;
  }

  .res-score {
    font-family: var(--font-mono);
    font-size: 2rem;
    font-weight: 800;
    line-height: 1.1;
  }

  .res-max {
    font-size: 1rem;
    font-weight: 600;
    opacity: 0.75;
  }

  .res-interp,
  .res-action {
    margin: 0;
    font-size: 0.88rem;
    line-height: 1.48;
  }

  .res-breakdown {
    padding: 10px;
    border-radius: var(--radius-md);
    background: var(--bg-surface);
    color: var(--text-primary);
    border: 1px solid var(--border-subtle);
    font-size: 0.8rem;
  }

  .bd-title {
    font-weight: 800;
    font-size: 0.72rem;
    text-transform: uppercase;
    color: var(--text-muted);
    margin-bottom: 5px;
  }

  .res-breakdown ul {
    margin: 0;
    padding-left: 1.15rem;
    display: flex;
    flex-direction: column;
    gap: 3px;
  }

  .res-foot {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding-top: 6px;
  }

  .disc {
    margin: 0;
    font-size: 0.75rem;
    opacity: 0.85;
  }
</style>
