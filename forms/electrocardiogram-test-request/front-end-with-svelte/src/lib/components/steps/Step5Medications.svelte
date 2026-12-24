<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import { TextAreaInput } from '@lilydesignsystem/svelte-headless';
  import { request } from '#lib/stores/request.svelte.js';

  const d = request.data.medications;
</script>

<Fieldset legend="5. Medications">
  <p class="hint">
    Relevant medications, especially QT-prolonging or rate-controlling drugs that affect ECG
    interpretation.
  </p>

  <Field
    label="Relevant medications"
    inputId="relevantMedications"
    description="e.g. QT-prolonging or rate-controlling drugs."
  >
    <TextAreaInput
      autoResize
      id="relevantMedications"
      aria-describedby="relevantMedications-desc"
      label="Relevant medications"
      rows={4}
      placeholder="e.g. Bisoprolol 5 mg OD, sotalol, amiodarone…"
      bind:value={d.relevantMedications}
    />
  </Field>
</Fieldset>
