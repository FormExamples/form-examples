<script lang="ts">
  import { request } from '#lib/stores/request.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { CheckboxInput, TextInput } from '@lilydesignsystem/svelte-headless';

  const b = request.data.bleeding;
</script>

<Fieldset legend="Bleeding & anticoagulation">
  <p class="hint">
    Anticoagulation, antiplatelet, and bleeding-disorder status relevant to arterial access.
  </p>

  <label class="checkbox-field">
    <CheckboxInput
      id="takingAnticoagulant"
      label="Taking an anticoagulant"
      bind:checked={b.takingAnticoagulant}
    />
    <span>Taking an anticoagulant</span>
  </label>

  <Field label="Anticoagulant agent" inputId="anticoagulantAgent">
    <TextInput
      id="anticoagulantAgent"
      label="Anticoagulant agent"
      placeholder="e.g. warfarin, apixaban, rivaroxaban"
      bind:value={b.anticoagulantAgent}
    />
  </Field>

  <label class="checkbox-field">
    <CheckboxInput
      id="takingAntiplatelet"
      label="Taking an antiplatelet"
      bind:checked={b.takingAntiplatelet}
    />
    <span>Taking an antiplatelet</span>
  </label>
  <label class="checkbox-field">
    <CheckboxInput
      id="bleedingDisorder"
      label="Known bleeding disorder"
      bind:checked={b.bleedingDisorder}
    />
    <span>Known bleeding disorder</span>
  </label>

  <label class="checkbox-field">
    <CheckboxInput
      label="All contrast, metformin and bleeding questions asked: anything not ticked does not apply"
      bind:checked={b.screenComplete}
    />
    <span>
      All contrast, metformin and bleeding questions asked: anything not ticked does not apply
    </span>
  </label>
</Fieldset>

<style>
  .checkbox-field {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-top: 0.5rem;
  }
</style>
