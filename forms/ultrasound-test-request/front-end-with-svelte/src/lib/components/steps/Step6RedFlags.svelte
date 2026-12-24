<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import { CheckboxGroup, CheckboxInput } from '@lilydesignsystem/svelte-headless';
  import { request } from '#lib/stores/request.svelte.js';

  const d = request.data;
</script>

<Fieldset legend="6. Red Flags">
  <p class="hint">Red flags auto-escalate the triage tier regardless of the other axes.</p>

  <Field label="Safety-critical red flags">
    <CheckboxGroup label="Safety-critical red flags">
      <label>
        <CheckboxInput label="Suspected DVT" bind:checked={d.redFlags.suspectedDvt} /> Suspected DVT (deep
        vein thrombosis)
      </label>
      <label>
        <CheckboxInput
          label="Suspected testicular torsion"
          bind:checked={d.redFlags.suspectedTesticularTorsion}
        /> Suspected testicular torsion
      </label>
      <label>
        <CheckboxInput label="Suspected AAA" bind:checked={d.redFlags.suspectedAaa} /> Suspected AAA (abdominal
        aortic aneurysm)
      </label>
    </CheckboxGroup>
  </Field>
</Fieldset>
