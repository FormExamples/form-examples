<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { TextInput } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.identification;
</script>

<Fieldset legend="Step 2 of 6 — Patient &amp; pregnancy phase">
  <p class="hint">
    Patient identifier and pregnancy phase (antenatal, intrapartum, or postnatal up to 42 days).
  </p>

  <Field label="Patient identifier" required inputId="identification-patientIdentifier">
    <TextInput
      id="identification-patientIdentifier"
      label="Patient identifier"
      placeholder="e.g. NHS-4401"
      required
      bind:value={s.patientIdentifier}
    />
  </Field>

  <Field label="Pregnancy phase" inputId="identification-gestationPhase">
    <Select
      id="identification-gestationPhase"
      label="Pregnancy phase"
      bind:value={s.gestationPhase}
    >
      <option value="">— Select —</option>
      <option value="antenatal">Antenatal</option>
      <option value="intrapartum">Intrapartum</option>
      <option value="postnatal">Postnatal (&lt;=42 days)</option>
    </Select>
  </Field>
</Fieldset>
