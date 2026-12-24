<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import { CheckboxGroup, CheckboxInput } from '@lilydesignsystem/svelte-headless';
  import { request } from '#lib/stores/request.svelte.js';

  const d = request.data.symptoms;
</script>

<Fieldset legend="4. Symptoms">
  <p class="hint">Respiratory symptoms relevant to the requested test.</p>

  <Field label="Respiratory symptoms" inputId="symptoms">
    <CheckboxGroup label="Respiratory symptoms">
      <label>
        <CheckboxInput label="Breathlessness" bind:checked={d.breathlessness} /> Breathlessness
      </label>
      <label><CheckboxInput label="Cough" bind:checked={d.cough} /> Cough</label>
      <label><CheckboxInput label="Wheeze" bind:checked={d.wheeze} /> Wheeze</label>
    </CheckboxGroup>
  </Field>
</Fieldset>
