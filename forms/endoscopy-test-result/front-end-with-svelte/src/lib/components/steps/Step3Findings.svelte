<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { CheckboxInput } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data;
</script>

<Fieldset legend="Step 3 of 4 — Structured findings &amp; complications">
  <p class="hint">Record structured pathology, tissue sampling, and any procedural complication.</p>

  <Field label="Mass lesion or suspected malignancy" inputId="findings-massOrMalignancy">
    <CheckboxInput
      id="findings-massOrMalignancy"
      label="Mass lesion or suspected malignancy"
      bind:checked={s.massOrMalignancy}
    />
  </Field>

  <Field label="Active GI bleeding identified" inputId="findings-activeBleeding">
    <CheckboxInput
      id="findings-activeBleeding"
      label="Active GI bleeding identified"
      bind:checked={s.activeBleeding}
    />
  </Field>

  <Field label="Oesophageal or gastric varices" inputId="findings-varicesFound">
    <CheckboxInput
      id="findings-varicesFound"
      label="Oesophageal or gastric varices"
      bind:checked={s.varicesFound}
    />
  </Field>

  <Field label="Stricture or luminal obstruction" inputId="findings-strictureFound">
    <CheckboxInput
      id="findings-strictureFound"
      label="Stricture or luminal obstruction"
      bind:checked={s.strictureFound}
    />
  </Field>

  <Field label="Peptic or mucosal ulcer" inputId="findings-ulcerFound">
    <CheckboxInput
      id="findings-ulcerFound"
      label="Peptic or mucosal ulcer"
      bind:checked={s.ulcerFound}
    />
  </Field>

  <Field label="Barrett oesophagus" inputId="findings-barrettsOesophagus">
    <CheckboxInput
      id="findings-barrettsOesophagus"
      label="Barrett oesophagus"
      bind:checked={s.barrettsOesophagus}
    />
  </Field>

  <Field label="Polyp(s) identified" inputId="findings-polypsFound">
    <CheckboxInput
      id="findings-polypsFound"
      label="Polyp(s) identified"
      bind:checked={s.polypsFound}
    />
  </Field>

  <Field
    label="Mucosal inflammation (oesophagitis / gastritis / colitis)"
    inputId="findings-inflammationFound"
  >
    <CheckboxInput
      id="findings-inflammationFound"
      label="Mucosal inflammation (oesophagitis / gastritis / colitis)"
      bind:checked={s.inflammationFound}
    />
  </Field>

  <Field label="Biopsy or polypectomy specimen taken" inputId="findings-biopsyTaken">
    <CheckboxInput
      id="findings-biopsyTaken"
      label="Biopsy or polypectomy specimen taken"
      bind:checked={s.biopsyTaken}
    />
  </Field>

  <Field label="Procedural complication" inputId="findings-complication">
    <Select id="findings-complication" label="Procedural complication" bind:value={s.complication}>
      <option value="">— Select —</option>
      <option value="none">None</option>
      <option value="bleeding">Procedural bleeding</option>
      <option value="perforation">Suspected perforation</option>
      <option value="other">Other</option>
    </Select>
  </Field>
</Fieldset>
