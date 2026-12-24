<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { resultStore } from '#lib/stores/result.svelte.js';

  const d = resultStore.data;
</script>

<Fieldset legend="3. Manometry & Appearance">
  <p class="hint">The manometry opening pressure and the macroscopic CSF appearance.</p>

  <Field
    label="Opening pressure (cmH₂O)"
    inputId="openingPressureCmh2o"
    description="Normal adult range approximately 6–25 cmH₂O when relaxed and laterally recumbent."
  >
    <NumberInput
      id="openingPressureCmh2o"
      aria-describedby="openingPressureCmh2o-desc"
      label="Opening pressure (cmH₂O)"
      min={0}
      max={100}
      step={0.1}
      bind:value={d.openingPressureCmh2o}
    />
  </Field>

  <Field label="CSF appearance" inputId="csfAppearance" required>
    <Select id="csfAppearance" label="CSF appearance" bind:value={d.csfAppearance} required>
      <option value="">Select…</option>
      <option value="clear">Clear</option>
      <option value="cloudy">Cloudy</option>
      <option value="turbid">Turbid</option>
      <option value="blood-stained">Blood-stained</option>
      <option value="xanthochromic">Xanthochromic</option>
    </Select>
  </Field>
</Fieldset>
