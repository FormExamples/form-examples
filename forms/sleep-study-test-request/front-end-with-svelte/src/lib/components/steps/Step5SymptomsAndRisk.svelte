<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import { CheckboxGroup, CheckboxInput } from '@lilydesignsystem/svelte-headless';
  import { request } from '#lib/stores/request.svelte.js';

  const sy = request.data.symptoms;
</script>

<Fieldset legend="5. Symptoms and Risk">
  <p class="hint">
    Occupational driving with sleepiness, and severe sleepiness, auto-escalate the triage tier.
  </p>

  <Field label="Symptoms and risk factors">
    <CheckboxGroup label="Symptoms and risk factors">
      <label>
        <CheckboxInput label="Witnessed apnoeas reported" bind:checked={sy.witnessedApnoeas} /> Witnessed
        apnoeas reported
      </label>
      <label>
        <CheckboxInput
          label="Occupational / vocational driver"
          bind:checked={sy.occupationalDriver}
        /> Occupational / vocational driver
      </label>
      <label>
        <CheckboxInput
          label="Established cardiovascular disease"
          bind:checked={sy.cardiovascularDisease}
        /> Established cardiovascular disease
      </label>
    </CheckboxGroup>
  </Field>

  <Field label="Questions asked">
    <CheckboxGroup label="Questions asked">
      <label>
        <CheckboxInput
          label="All symptom, driving and heart-disease questions asked: anything not ticked does not apply"
          bind:checked={sy.screenComplete}
        />
        All symptom, driving and heart-disease questions asked: anything not ticked does not apply
      </label>
    </CheckboxGroup>
  </Field>
</Fieldset>
