<script lang="ts">
  import type { VitalSigns } from '../../lib/types/medical';

  interface Props {
    vitals: VitalSigns;
    onApply: (vitals: VitalSigns) => void;
    onClose: () => void;
  }

  let { vitals, onApply, onClose }: Props = $props();

  let tempF = $state('');
  let hr = $state('');
  let sbp = $state('');
  let dbp = $state('');
  let rr = $state('');
  let spo2 = $state('');

  $effect(() => {
    tempF = vitals.tempF !== undefined ? String(vitals.tempF) : '';
    hr = vitals.hr !== undefined ? String(vitals.hr) : '';
    sbp = vitals.sbp !== undefined ? String(vitals.sbp) : '';
    dbp = vitals.dbp !== undefined ? String(vitals.dbp) : '';
    rr = vitals.rr !== undefined ? String(vitals.rr) : '';
    spo2 = vitals.spo2 !== undefined ? String(vitals.spo2) : '';
  });

  function parseOpt(v: string): number | undefined {
    const n = Number(v);
    return v.trim() !== '' && !Number.isNaN(n) ? n : undefined;
  }

  function handleApply(e: Event) {
    e.preventDefault();
    const out: VitalSigns = {};
    const t = parseOpt(tempF);
    const h = parseOpt(hr);
    const s = parseOpt(sbp);
    const d = parseOpt(dbp);
    const r = parseOpt(rr);
    const o = parseOpt(spo2);
    if (t !== undefined) out.tempF = t;
    if (h !== undefined) out.hr = h;
    if (s !== undefined) out.sbp = s;
    if (d !== undefined) out.dbp = d;
    if (r !== undefined) out.rr = r;
    if (o !== undefined) out.spo2 = o;
    onApply(out);
    onClose();
  }
</script>

<form class="vitals-popover card" onsubmit={handleApply}>
  <div class="vp-head">
    <strong>Attach Vital Signs to Next Message</strong>
    <button type="button" class="btn btn-sm btn-ghost" onclick={onClose} aria-label="Close vitals">✕</button>
  </div>
  <p class="vp-hint">Optional — evaluated deterministically for danger thresholds before calling your AI.</p>

  <div class="vp-grid">
    <div>
      <label class="field-label" for="v-temp">Temp (°F)</label>
      <input id="v-temp" type="number" step="0.1" class="field-input" placeholder="98.6" bind:value={tempF} />
    </div>
    <div>
      <label class="field-label" for="v-hr">Heart Rate (bpm)</label>
      <input id="v-hr" type="number" class="field-input" placeholder="76" bind:value={hr} />
    </div>
    <div>
      <label class="field-label" for="v-sbp">Systolic BP</label>
      <input id="v-sbp" type="number" class="field-input" placeholder="120" bind:value={sbp} />
    </div>
    <div>
      <label class="field-label" for="v-dbp">Diastolic BP</label>
      <input id="v-dbp" type="number" class="field-input" placeholder="80" bind:value={dbp} />
    </div>
    <div>
      <label class="field-label" for="v-rr">Resp Rate (/min)</label>
      <input id="v-rr" type="number" class="field-input" placeholder="16" bind:value={rr} />
    </div>
    <div>
      <label class="field-label" for="v-spo2">Oxygen SpO2 (%)</label>
      <input id="v-spo2" type="number" class="field-input" placeholder="98" bind:value={spo2} />
    </div>
  </div>

  <div class="vp-actions">
    <button
      type="button"
      class="btn btn-sm"
      onclick={() => {
        onApply({});
        onClose();
      }}
    >
      Clear Vitals
    </button>
    <button type="submit" class="btn btn-primary btn-sm">Attach Vitals</button>
  </div>
</form>

<style>
  .vitals-popover {
    padding: 12px 14px;
    margin-bottom: 8px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .vp-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 0.88rem;
  }

  .vp-hint {
    margin: 0;
    font-size: 0.78rem;
    color: var(--text-muted);
  }

  .vp-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(115px, 1fr));
    gap: 8px;
  }

  .vp-actions {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
  }
</style>
