<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { TextAreaInput } from '@lilydesignsystem/svelte-headless';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';

  const s = assessment.data;
</script>

<Fieldset legend="Step 2 of 4 — Examination &amp; dating">
  <p class="hint">Record scan type, gestational age, plurality, and technical adequacy.</p>

  <Field label="Obstetric scan type" required inputId="scan-scanType">
    <Select id="scan-scanType" label="Obstetric scan type" required bind:value={s.scanType}>
      <option value="">— Select —</option>
      <option value="viability">Early pregnancy / viability</option>
      <option value="dating">Dating (11+2 to 14+1)</option>
      <option value="nuchal-translucency">Nuchal translucency / combined</option>
      <option value="anomaly">Mid-trimester anomaly (18+0 to 20+6)</option>
      <option value="growth">Serial growth &amp; wellbeing</option>
      <option value="doppler">Fetal Doppler surveillance</option>
      <option value="cervical-length">Cervical length</option>
      <option value="placental-location">Placental location</option>
      <option value="other">Other</option>
    </Select>
  </Field>

  <Field label="Gestational age (completed weeks)" inputId="scan-gestationWeeks">
    <NumberInput
      id="scan-gestationWeeks"
      label="Gestational age (completed weeks)"
      min={4}
      max={44}
      step={1}
      bind:value={s.gestationWeeks}
    />
  </Field>

  <Field label="Number of fetuses" inputId="scan-fetalCount">
    <NumberInput
      id="scan-fetalCount"
      label="Number of fetuses"
      min={0}
      max={6}
      step={1}
      bind:value={s.fetalCount}
    />
  </Field>

  <Field label="Examination adequacy" inputId="scan-scanAdequacy">
    <Select id="scan-scanAdequacy" label="Examination adequacy" bind:value={s.scanAdequacy}>
      <option value="">— Select —</option>
      <option value="adequate">Adequate views</option>
      <option value="limited">Limited by fetal position or habitus</option>
      <option value="non-diagnostic">Non-diagnostic / rescan required</option>
    </Select>
  </Field>

  <Field label="Clinical history &amp; indication" inputId="scan-clinicalHistory">
    <TextAreaInput
      autoResize
      id="scan-clinicalHistory"
      label="Clinical history &amp; indication"
      placeholder=""
      bind:value={s.clinicalHistory}
    />
  </Field>
</Fieldset>
