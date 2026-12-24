<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { CheckboxGroup, CheckboxInput } from '@lilydesignsystem/svelte-headless';
  import { request } from '#lib/stores/request.svelte.js';

  const d = request.data;
</script>

<Fieldset legend="5. Cardiac Safety Screen">
  <p class="hint">
    Safety factors that determine whether the stress test can proceed as requested. Recent acute
    coronary syndrome and severe symptomatic aortic stenosis contraindicate exercise testing.
  </p>

  <Field label="Safety factors">
    <CheckboxGroup label="Safety factors">
      <label>
        <CheckboxInput
          label="Known coronary artery disease"
          bind:checked={d.safety.knownCoronaryArteryDisease}
        /> Known coronary artery disease
      </label>
      <label>
        <CheckboxInput
          label="Recent acute coronary syndrome"
          bind:checked={d.safety.recentAcuteCoronarySyndrome}
        /> Recent acute coronary syndrome
      </label>
      <label>
        <CheckboxInput
          label="Uncontrolled hypertension"
          bind:checked={d.safety.uncontrolledHypertension}
        /> Uncontrolled hypertension
      </label>
      <label>
        <CheckboxInput label="Taking a beta-blocker" bind:checked={d.safety.betaBlocker} /> Taking a beta-blocker
      </label>
    </CheckboxGroup>
  </Field>

  <Field label="Aortic stenosis severity" inputId="aorticStenosis">
    <Select
      id="aorticStenosis"
      label="Aortic stenosis severity"
      bind:value={d.safety.aorticStenosis}
    >
      <option value="">Select…</option>
      <option value="none">None</option>
      <option value="mild">Mild</option>
      <option value="moderate">Moderate</option>
      <option value="severe">Severe (symptomatic)</option>
      <option value="unknown">Unknown</option>
    </Select>
  </Field>

  <Field label="Questions asked">
    <CheckboxGroup label="Questions asked">
      <label>
        <CheckboxInput
          label="All cardiac-safety and ability-to-exercise questions asked: anything not ticked does not apply"
          bind:checked={d.safety.screenComplete}
        />
        All cardiac-safety and ability-to-exercise questions asked: anything not ticked does not apply
      </label>
    </CheckboxGroup>
  </Field>
</Fieldset>
