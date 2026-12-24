<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import { CheckboxGroup, CheckboxInput } from '@lilydesignsystem/svelte-headless';
  import { request } from '#lib/stores/request.svelte.js';

  const d = request.data;
</script>

<Fieldset legend="5. Preparation">
  <p class="hint">Flag the preparation the patient must complete — drives the suitability axis.</p>

  <Field label="Preparation flagged">
    <CheckboxGroup label="Preparation flagged">
      <label>
        <CheckboxInput label="Fasting required" bind:checked={d.prep.fastingRequired} /> Fasting required
        (e.g. upper-abdominal / biliary)
      </label>
      <label>
        <CheckboxInput label="Full bladder required" bind:checked={d.prep.fullBladderRequired} /> Full
        bladder required (e.g. pelvic / lower urinary tract)
      </label>
    </CheckboxGroup>
  </Field>
</Fieldset>
