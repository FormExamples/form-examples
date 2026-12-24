<script lang="ts">
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { TextAreaInput } from '@lilydesignsystem/svelte-headless';
  import { formState } from '$stores/formState.svelte';

  const d = formState.data;
</script>

<Fieldset legend="8. Check-in" data-step="8">
  <Field label="Narrative" inputId="checkInNarrative">
    <TextAreaInput
      autoResize
      id="checkInNarrative"
      label="Narrative"
      rows={3}
      bind:value={d.checkIn.narrative}
    />
  </Field>

  <Field label="Since last changes" inputId="checkInSinceLastChanges">
    <TextAreaInput
      autoResize
      id="checkInSinceLastChanges"
      label="Since last changes"
      rows={3}
      bind:value={d.checkIn.since_last_changes}
    />
  </Field>

  <Field label="Blockers" inputId="checkInBlockers">
    <TextAreaInput
      autoResize
      id="checkInBlockers"
      label="Blockers"
      rows={3}
      bind:value={d.checkIn.blockers}
    />
  </Field>

  <Field label="Asks" inputId="checkInAsks">
    <TextAreaInput autoResize id="checkInAsks" label="Asks" rows={3} bind:value={d.checkIn.asks} />
  </Field>
</Fieldset>
