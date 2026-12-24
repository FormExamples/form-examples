<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import { CheckboxGroup, CheckboxInput, DateInput } from '@lilydesignsystem/svelte-headless';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { request } from '#lib/stores/request.svelte.js';

  const d = request.data;
</script>

<Fieldset legend="4. Cytology Context">
  <p class="hint">HPV testing, previous abnormal cytology, and cervical-smear timing.</p>

  <Field label="HPV testing">
    <CheckboxGroup label="HPV testing">
      <label>
        <CheckboxInput
          label="High-risk HPV test requested"
          bind:checked={d.context.hpvTestRequested}
        />
        High-risk HPV test requested
      </label>
    </CheckboxGroup>
  </Field>

  <Field label="Previous abnormal cytology" inputId="previousAbnormalCytology">
    <Select
      id="previousAbnormalCytology"
      label="Previous abnormal cytology"
      bind:value={d.context.previousAbnormalCytology}
    >
      <option value="">Select…</option>
      <option value="none">None</option>
      <option value="borderline">Borderline</option>
      <option value="low-grade">Low-grade</option>
      <option value="high-grade">High-grade</option>
      <option value="unknown">Unknown</option>
    </Select>
  </Field>

  <Field label="Last menstrual period (LMP)" inputId="lastMenstrualPeriodDate">
    <DateInput
      id="lastMenstrualPeriodDate"
      label="Last menstrual period (LMP)"
      bind:value={d.context.lastMenstrualPeriodDate}
    />
  </Field>
</Fieldset>
