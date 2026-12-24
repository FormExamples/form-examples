<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import { CheckboxGroup, CheckboxInput } from '@lilydesignsystem/svelte-headless';
  import { request } from '#lib/stores/request.svelte.js';

  const d = request.data.riskFactors;
</script>

<Fieldset legend="6. Risk Factors">
  <p class="hint">Risk factors that raise clinical priority.</p>

  <Field label="Risk factors">
    <CheckboxGroup label="Risk factors">
      <label>
        <CheckboxInput label="Diabetes (retinopathy risk)" bind:checked={d.diabetes} /> Diabetes (retinopathy
        risk)
      </label>
      <label>
        <CheckboxInput label="Known glaucoma" bind:checked={d.knownGlaucoma} /> Known glaucoma
      </label>
    </CheckboxGroup>
  </Field>

  <Field label="Questions asked">
    <CheckboxGroup label="Questions asked">
      <label>
        <CheckboxInput
          label="All symptom and risk-factor questions asked: anything not ticked does not apply"
          bind:checked={d.screenComplete}
        />
        All symptom and risk-factor questions asked: anything not ticked does not apply
      </label>
    </CheckboxGroup>
  </Field>
</Fieldset>
