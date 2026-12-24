<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import { CheckboxGroup, CheckboxInput, TextAreaInput } from '@lilydesignsystem/svelte-headless';
  import { request } from '#lib/stores/request.svelte.js';

  const d = request.data;
</script>

<Fieldset legend="4. Symptoms and Exercise Capacity">
  <p class="hint">Presenting symptoms, ability to exercise, and resting ECG findings.</p>

  <Field label="Symptoms present">
    <CheckboxGroup label="Symptoms present">
      <label>
        <CheckboxInput label="Chest pain" bind:checked={d.symptoms.symptomChestPain} /> Chest pain
      </label>
      <label>
        <CheckboxInput
          label="Breathlessness (dyspnoea)"
          bind:checked={d.symptoms.symptomBreathlessness}
        /> Breathlessness (dyspnoea)
      </label>
      <label>
        <CheckboxInput label="Palpitations" bind:checked={d.symptoms.symptomPalpitations} /> Palpitations
      </label>
    </CheckboxGroup>
  </Field>

  <Field
    label="Exercise capacity"
    description="Exercise tests (treadmill ECG, exercise stress echo) require the patient to be able to exercise."
  >
    <CheckboxGroup label="Exercise capacity">
      <label>
        <CheckboxInput label="Able to exercise" bind:checked={d.symptoms.ableToExercise} /> Able to exercise
      </label>
    </CheckboxGroup>
  </Field>

  <Field label="Resting ECG findings" inputId="restingEcgFindings">
    <TextAreaInput
      autoResize
      id="restingEcgFindings"
      label="Resting ECG findings"
      rows={2}
      placeholder="e.g. LBBB, paced rhythm, resting ST changes — may affect test selection."
      bind:value={d.symptoms.restingEcgFindings}
    />
  </Field>
</Fieldset>
