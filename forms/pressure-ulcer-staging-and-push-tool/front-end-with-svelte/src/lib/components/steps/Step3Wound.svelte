<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.wound;
</script>

<Fieldset legend="Step 3 of 4 — NPIAP/EPUAP stage &amp; PUSH 3.0 score (0–17)">
  <p class="hint">Stage the pressure injury and score PUSH area, exudate, and tissue type.</p>

  <Field label="NPIAP / EPUAP Category / Stage" inputId="wound-npiapStage">
    <Select id="wound-npiapStage" label="NPIAP / EPUAP Category / Stage" bind:value={s.npiapStage}>
      <option value="">— Select —</option>
      <option value="category-1">Category/Stage 1 — Non-blanchable erythema</option>
      <option value="category-2">Category/Stage 2 — Partial-thickness skin loss</option>
      <option value="category-3">Category/Stage 3 — Full-thickness skin loss</option>
      <option value="category-4">
        Category/Stage 4 — Full-thickness tissue loss (bone/tendon)
      </option>
      <option value="unstageable">Unstageable — Obscured by slough/eschar</option>
      <option value="dtpi">Deep Tissue Pressure Injury (DTPI)</option>
    </Select>
  </Field>

  <Field label="PUSH Length × Width area score" inputId="wound-lengthXWidth">
    <Select
      id="wound-lengthXWidth"
      label="PUSH Length × Width area score"
      bind:value={s.lengthXWidth}
    >
      <option value="">— Select —</option>
      <option value="0">0 — Closed / 0 cm²</option>
      <option value="1">1 — &lt; 0.3 cm²</option>
      <option value="2">2 — 0.3–0.6 cm²</option>
      <option value="3">3 — 0.7–1.0 cm²</option>
      <option value="4">4 — 1.1–2.0 cm²</option>
      <option value="5">5 — 2.1–3.0 cm²</option>
      <option value="6">6 — 3.1–4.0 cm²</option>
      <option value="7">7 — 4.1–8.0 cm²</option>
      <option value="8">8 — 8.1–12.0 cm²</option>
      <option value="9">9 — 12.1–24.0 cm²</option>
      <option value="10">10 — &gt; 24.0 cm²</option>
    </Select>
  </Field>

  <Field label="Exudate amount (after dressing removal)">
    <RadioGroup label="Exudate amount (after dressing removal)">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="wound-exudateAmount"
          value="0"
          bind:group={s.exudateAmount}
        />
        0 — None
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="wound-exudateAmount"
          value="1"
          bind:group={s.exudateAmount}
        />
        1 — Light
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="wound-exudateAmount"
          value="2"
          bind:group={s.exudateAmount}
        />
        2 — Moderate
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="wound-exudateAmount"
          value="3"
          bind:group={s.exudateAmount}
        />
        3 — Heavy
      </label>
    </RadioGroup>
  </Field>

  <Field label="Worst tissue type in wound bed" inputId="wound-tissueType">
    <Select id="wound-tissueType" label="Worst tissue type in wound bed" bind:value={s.tissueType}>
      <option value="">— Select —</option>
      <option value="0">0 — Closed / resurfaced</option>
      <option value="1">1 — Epithelial tissue</option>
      <option value="2">2 — Granulation tissue</option>
      <option value="3">3 — Slough</option>
      <option value="4">4 — Necrotic tissue / eschar</option>
    </Select>
  </Field>
</Fieldset>
