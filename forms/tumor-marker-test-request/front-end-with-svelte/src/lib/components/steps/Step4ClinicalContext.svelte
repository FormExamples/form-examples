<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import {
    CheckboxInput,
    DateInput,
    TextAreaInput,
    TextInput
  } from '@lilydesignsystem/svelte-headless';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { request } from '#lib/stores/request.svelte.js';

  const d = request.data.context;
</script>

<Fieldset legend="4. Clinical Context">
  <p class="hint">
    Indication, clinical details, known cancer site, and prior marker value — the highest-value
    fields.
  </p>

  <Field label="Primary indication" inputId="primaryIndication" required>
    <Select
      id="primaryIndication"
      label="Primary indication"
      bind:value={d.primaryIndication}
      required
    >
      <option value="">— Select —</option>
      <option value="suspected-malignancy">Suspected malignancy</option>
      <option value="cancer-monitoring">Cancer monitoring</option>
      <option value="treatment-response">Treatment response</option>
      <option value="recurrence-surveillance">Recurrence surveillance</option>
      <option value="screening-high-risk">Screening (high-risk)</option>
      <option value="characterise-mass">Characterise mass</option>
      <option value="other">Other</option>
    </Select>
  </Field>

  <Field label="Clinical details" inputId="clinicalDetails" required>
    <TextAreaInput
      autoResize
      id="clinicalDetails"
      label="Clinical details"
      rows={3}
      placeholder="e.g. Postmenopausal woman with abdominal distension and pelvic mass."
      bind:value={d.clinicalDetails}
    />
  </Field>

  <Field label="Known / suspected cancer site" inputId="knownCancerSite">
    <TextInput
      id="knownCancerSite"
      label="Known / suspected cancer site"
      bind:value={d.knownCancerSite}
    />
  </Field>

  <Field label="Treatment status" inputId="onTreatment">
    <label class="flex items-center gap-2" for="onTreatment">
      <CheckboxInput
        id="onTreatment"
        label="Patient is currently on cancer treatment"
        bind:checked={d.onTreatment}
      />
      <span class="text-sm text-base-content">Patient is currently on cancer treatment</span>
    </label>
  </Field>

  <Field
    label="Previous marker value"
    inputId="previousMarkerValue"
    description="The most recent prior result, if monitoring."
  >
    <NumberInput
      id="previousMarkerValue"
      aria-describedby="previousMarkerValue-desc"
      label="Previous marker value"
      min={0}
      step={0.01}
      bind:value={d.previousMarkerValue}
    />
  </Field>

  <Field label="Previous marker date" inputId="previousMarkerDate">
    <DateInput
      id="previousMarkerDate"
      label="Previous marker date"
      bind:value={d.previousMarkerDate}
    />
  </Field>

  <label class="flex items-center gap-2">
    <CheckboxInput
      label="The treatment question has been asked: if it is not ticked, the patient is not on cancer treatment"
      bind:checked={d.screenComplete}
    />
    <span>
      The treatment question has been asked: if it is not ticked, the patient is not on cancer
      treatment
    </span>
  </label>
</Fieldset>
