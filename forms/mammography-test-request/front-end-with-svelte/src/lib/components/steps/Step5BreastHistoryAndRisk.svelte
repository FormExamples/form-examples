<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { CheckboxGroup, CheckboxInput, DateInput } from '@lilydesignsystem/svelte-headless';
  import Alert from '@lilydesignsystem/svelte-headless/Alert';
  import { requestStore } from '#lib/stores/request.svelte.js';

  const d = requestStore.data.history;
</script>

<Fieldset legend="5. Breast History and Risk">
  <p class="hint">Previous imaging, family history, implants, pregnancy / lactation, and HRT.</p>

  <Field label="Previous mammogram" inputId="previousMammogram">
    <Select id="previousMammogram" label="Previous mammogram" bind:value={d.previousMammogram}>
      <option value="">Select…</option>
      <option value="none">None</option>
      <option value="normal">Normal</option>
      <option value="abnormal">Abnormal</option>
      <option value="unknown">Unknown</option>
    </Select>
  </Field>

  <Field label="Previous mammogram date" inputId="previousMammogramDate">
    <DateInput
      id="previousMammogramDate"
      label="Previous mammogram date"
      bind:value={d.previousMammogramDate}
    />
  </Field>

  <Field label="Pregnancy / lactation" inputId="pregnancyOrLactating">
    <Select
      id="pregnancyOrLactating"
      label="Pregnancy / lactation"
      bind:value={d.pregnancyOrLactating}
    >
      <option value="">Select…</option>
      <option value="no">No</option>
      <option value="pregnant">Pregnant</option>
      <option value="lactating">Lactating</option>
      <option value="unknown">Unknown</option>
    </Select>
  </Field>

  {#if d.pregnancyOrLactating === 'pregnant' || d.pregnancyOrLactating === 'lactating'}
    <Alert type="warning" heading="Radiation justification required">
      <p>
        A pregnant or lactating patient requires IR(ME)R 2017 justification for ionising-radiation
        exposure; consider ultrasound as first-line.
      </p>
    </Alert>
  {/if}

  <Field label="Risk factors">
    <CheckboxGroup label="Risk factors">
      <label>
        <CheckboxInput
          label="Family history of breast cancer"
          bind:checked={d.familyHistoryBreastCancer}
        />
        Family history of breast cancer
      </label>
      <label>
        <CheckboxInput label="Breast implants" bind:checked={d.breastImplants} /> Breast implants
      </label>
      <label>
        <CheckboxInput
          label="Hormone replacement therapy"
          bind:checked={d.hormoneReplacementTherapy}
        />
        Hormone replacement therapy (HRT)
      </label>
    </CheckboxGroup>
  </Field>

  <Field label="Questions asked">
    <CheckboxGroup label="Questions asked">
      <label>
        <CheckboxInput
          label="All symptom and breast-history questions asked: anything not ticked does not apply"
          bind:checked={d.screenComplete}
        />
        All symptom and breast-history questions asked: anything not ticked does not apply
      </label>
    </CheckboxGroup>
  </Field>
</Fieldset>
