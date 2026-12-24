<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { CheckboxGroup, CheckboxInput, TextAreaInput } from '@lilydesignsystem/svelte-headless';
  import { requestStore } from '#lib/stores/request.svelte.js';

  const d = requestStore.data.safety;
</script>

<Fieldset legend="5. Radiation Safety">
  <p class="hint">Pregnancy status, recent similar imaging, and the IR(ME)R justification.</p>

  <Field
    label="Pregnancy status"
    inputId="pregnancyStatus"
    description="IR(ME)R 2017 pregnancy procedure."
  >
    <Select
      id="pregnancyStatus"
      aria-describedby="pregnancyStatus-desc"
      label="Pregnancy status"
      bind:value={d.pregnancyStatus}
    >
      <option value="">Select…</option>
      <option value="not-applicable">Not applicable</option>
      <option value="not-pregnant">Not pregnant</option>
      <option value="possible">Possible</option>
      <option value="pregnant">Pregnant</option>
      <option value="unknown">Unknown</option>
    </Select>
  </Field>

  <Field label="Recent imaging">
    <CheckboxGroup label="Recent imaging">
      <label>
        <CheckboxInput label="Recent similar X-ray" bind:checked={d.recentSimilarXray} />
        A similar X-ray of the same region was recently performed
      </label>
    </CheckboxGroup>
  </Field>

  <Field
    label="IR(ME)R justification"
    inputId="irMeRJustification"
    description="Clinical benefit weighed against the radiation detriment."
  >
    <TextAreaInput
      autoResize
      id="irMeRJustification"
      aria-describedby="irMeRJustification-desc"
      label="IR(ME)R justification"
      rows={3}
      placeholder="Why the clinical benefit outweighs the radiation detriment…"
      bind:value={d.irMeRJustification}
    />
  </Field>
</Fieldset>
