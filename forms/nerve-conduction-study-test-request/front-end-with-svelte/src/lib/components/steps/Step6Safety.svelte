<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import { CheckboxGroup, CheckboxInput } from '@lilydesignsystem/svelte-headless';
  import { request } from '#lib/stores/request.svelte.js';

  const s = request.data.safety;
</script>

<Fieldset legend="6. Safety">
  <p class="hint">
    Factors affecting needle EMG and electrical stimulation — drive the procedural-risk axis.
  </p>

  <Field label="Safety factors">
    <CheckboxGroup label="Safety factors">
      <label><CheckboxInput label="Diabetes" bind:checked={s.diabetes} /> Diabetes</label>
      <label>
        <CheckboxInput label="Taking anticoagulant" bind:checked={s.takingAnticoagulant} /> Taking anticoagulant
      </label>
      <label>
        <CheckboxInput label="Pacemaker or ICD" bind:checked={s.pacemakerOrIcd} /> Pacemaker or ICD
      </label>
    </CheckboxGroup>
  </Field>

  <Field label="Questions asked">
    <CheckboxGroup label="Questions asked">
      <label>
        <CheckboxInput
          label="All procedural-safety questions asked: anything not ticked does not apply"
          bind:checked={s.screenComplete}
        />
        All procedural-safety questions asked: anything not ticked does not apply
      </label>
    </CheckboxGroup>
  </Field>
</Fieldset>
