<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import { CheckboxGroup, CheckboxInput, TextInput } from '@lilydesignsystem/svelte-headless';
  import Alert from '@lilydesignsystem/svelte-headless/Alert';
  import { requestStore } from '#lib/stores/result.svelte.js';

  const b = requestStore.data.bleeding;
</script>

<Fieldset legend="5. Bleeding Risk">
  <p class="hint">
    Anticoagulation and antiplatelet therapy drive the pre-procedure risk axis and the anticoagulant
    action for the booking team.
  </p>

  <Field label="Bleeding-risk factors">
    <CheckboxGroup label="Bleeding-risk factors">
      <label>
        <CheckboxInput label="Taking anticoagulant" bind:checked={b.takingAnticoagulant} /> Taking an
        anticoagulant
      </label>
      <label>
        <CheckboxInput label="Taking antiplatelet" bind:checked={b.takingAntiplatelet} /> Taking an antiplatelet
        agent
      </label>
      <label>
        <CheckboxInput label="Previous bladder cancer" bind:checked={b.previousBladderCancer} /> Previous
        bladder cancer
      </label>
    </CheckboxGroup>
  </Field>

  {#if b.takingAnticoagulant}
    <Field label="Anticoagulant agent" inputId="anticoagulantAgent">
      <TextInput
        id="anticoagulantAgent"
        label="Anticoagulant agent"
        placeholder="e.g. warfarin, apixaban, rivaroxaban"
        bind:value={b.anticoagulantAgent}
      />
    </Field>
    <Alert type="warning" heading="High bleeding risk on anticoagulation">
      <p>
        Confirm the agent and indication; plan peri-procedure hold / bridging per local
        anticoagulation policy before any biopsy or resection.
      </p>
    </Alert>
  {/if}

  <Field label="Questions asked">
    <CheckboxGroup label="Questions asked">
      <label>
        <CheckboxInput
          label="All infection and bleeding-risk questions asked: anything not ticked does not apply"
          bind:checked={b.screenComplete}
        />
        All infection and bleeding-risk questions asked: anything not ticked does not apply
      </label>
    </CheckboxGroup>
  </Field>
</Fieldset>
