<script lang="ts">
  import { store } from '#lib/state.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { TextAreaInput, TextInput } from '@lilydesignsystem/svelte-headless';
</script>

<Fieldset legend="Step 3 — Surgical team">
  <div class="field-grid">
    <Field
      label="Lead surgeon"
      inputId="step-3-lead-surgeon-name"
      error={store.errors['step-3-lead-surgeon-name']}
    >
      <TextInput
        id="step-3-lead-surgeon-name"
        label="Lead surgeon"
        bind:value={store.data.team.leadSurgeonName}
        aria-invalid={store.errors['step-3-lead-surgeon-name'] ? 'true' : undefined}
      />
    </Field>
    <Field label="Lead surgeon GMC">
      <TextInput label="Lead surgeon GMC" bind:value={store.data.team.leadSurgeonGmc} />
    </Field>
    <Field label="First assistant">
      <TextInput label="First assistant" bind:value={store.data.team.firstAssistant} />
    </Field>
    <Field label="Second assistant">
      <TextInput label="Second assistant" bind:value={store.data.team.secondAssistant} />
    </Field>
    <Field label="Anaesthetist">
      <TextInput label="Anaesthetist" bind:value={store.data.team.anaesthetistName} />
    </Field>
    <Field label="Anaesthetist GMC">
      <TextInput label="Anaesthetist GMC" bind:value={store.data.team.anaesthetistGmc} />
    </Field>
    <Field label="ODP"><TextInput label="ODP" bind:value={store.data.team.odp} /></Field>
    <Field label="Scrub nurse">
      <TextInput label="Scrub nurse" bind:value={store.data.team.scrubNurse} />
    </Field>
    <Field label="Circulating nurse">
      <TextInput label="Circulating nurse" bind:value={store.data.team.circulatingNurse} />
    </Field>
    <Field label="Students present (names / roles)" class="field-span-2">
      <TextAreaInput
        autoResize
        label="Students present (names / roles)"
        rows={2}
        bind:value={store.data.team.studentsPresent}
      />
    </Field>
  </div>
</Fieldset>
