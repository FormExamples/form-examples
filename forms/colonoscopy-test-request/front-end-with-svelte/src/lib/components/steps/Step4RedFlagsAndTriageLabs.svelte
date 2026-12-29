<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';
  import { CheckboxGroup, CheckboxInput } from '@lilydesignsystem/svelte-headless';
  import Alert from '@lilydesignsystem/svelte-headless/Alert';
  import { request } from '#lib/stores/request.svelte.js';
  import { FIT_POSITIVE_THRESHOLD, scoreUrgency } from '#lib/engine/urgency-rules.js';

  const d = request.data;

  const urgency = $derived(scoreUrgency(d));
</script>

<Fieldset legend="4. Red Flags and Triage Labs">
  <p class="hint">
    Lower-GI red flags and FIT / haemoglobin results drive the cancer-pathway urgency axis.
  </p>

  <Field label="Lower-GI red flags (NICE NG12)">
    <CheckboxGroup label="Lower-GI red flags">
      <label>
        <CheckboxInput label="Unexplained weight loss" bind:checked={d.redFlags.weightLoss} /> Unexplained
        weight loss
      </label>
      <label>
        <CheckboxInput label="Iron-deficiency anaemia" bind:checked={d.redFlags.anaemia} /> Iron-deficiency
        anaemia
      </label>
      <label>
        <CheckboxInput
          label="Palpable abdominal / rectal mass"
          bind:checked={d.redFlags.abdominalMass}
        /> Palpable abdominal / rectal mass
      </label>
      <label>
        <CheckboxInput
          label="Unexplained rectal bleeding"
          bind:checked={d.redFlags.rectalBleeding}
        /> Unexplained rectal bleeding
      </label>
    </CheckboxGroup>
  </Field>

  {#if urgency.firedRules.some((rule) => rule.ruleId === 'R-URGENCY-RED-FLAG-2WW')}
    <Alert type="warning" heading="Suspected-cancer pathway">
      <p>
        The example pathway escalates a recorded mass or a combination of lower-GI red flags for
        suspected-cancer review.
      </p>
    </Alert>
  {/if}

  <Field
    label="FIT result"
    inputId="fitResultUgG"
    description="µg Hb/g — ≥ 10 triggers the suspected-cancer 2WW pathway (NICE DG56)."
  >
    <NumberInput
      id="fitResultUgG"
      aria-describedby="fitResultUgG-desc"
      label="FIT result"
      min={0}
      step={0.1}
      bind:value={d.redFlags.fitResultUgG}
    />
  </Field>

  {#if urgency.firedRules.some((rule) => rule.ruleId === 'R-URGENCY-FIT-2WW')}
    <Alert type="warning" heading="Positive FIT">
      <p>
        FIT ≥ {FIT_POSITIVE_THRESHOLD} µg Hb/g (NICE DG56) escalates this request to the two-week-wait
        suspected-cancer pathway.
      </p>
    </Alert>
  {/if}

  <Field label="Haemoglobin" inputId="haemoglobinGL" description="g/L">
    <NumberInput
      id="haemoglobinGL"
      aria-describedby="haemoglobinGL-desc"
      label="Haemoglobin"
      min={0}
      step={0.1}
      bind:value={d.redFlags.haemoglobinGL}
    />
  </Field>
</Fieldset>
