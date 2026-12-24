<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import { CheckboxGroup, CheckboxInput } from '@lilydesignsystem/svelte-headless';
  import Alert from '@lilydesignsystem/svelte-headless/Alert';
  import { request } from '#lib/stores/request.svelte.js';

  const d = request.data.redFlags;
</script>

<Fieldset legend="6. Red Flags">
  <p class="hint">
    Acute red flags auto-escalate the urgency tier and set clinical priority to high, regardless of
    the other axes.
  </p>

  <Field label="Acute red flags">
    <CheckboxGroup label="Acute red flags">
      <label>
        <CheckboxInput
          label="Suspected infective endocarditis"
          bind:checked={d.suspectedEndocarditis}
        />
        Suspected infective endocarditis
      </label>
      <label>
        <CheckboxInput
          label="Severe symptomatic valve disease"
          bind:checked={d.severeSymptomaticValve}
        />
        Severe symptomatic valve disease
      </label>
      <label>
        <CheckboxInput label="Acute heart failure" bind:checked={d.acuteHeartFailure} />
        Acute heart failure
      </label>
    </CheckboxGroup>
  </Field>

  {#if d.suspectedEndocarditis || d.acuteHeartFailure}
    <Alert type="error" heading="Emergency triage">
      <p>
        This red flag auto-escalates triage to emergency / inpatient echo. Discuss with cardiology
        now; do not wait for a routine clinic.
      </p>
    </Alert>
  {:else if d.severeSymptomaticValve}
    <Alert type="warning" heading="Urgent triage">
      <p>Severe symptomatic valve disease auto-escalates triage to urgent.</p>
    </Alert>
  {/if}

  <Field label="Questions asked">
    <CheckboxGroup label="Questions asked">
      <label>
        <CheckboxInput
          label="All symptom and red-flag questions asked: anything not ticked does not apply"
          bind:checked={d.screenComplete}
        />
        All symptom and red-flag questions asked: anything not ticked does not apply
      </label>
    </CheckboxGroup>
  </Field>
</Fieldset>
