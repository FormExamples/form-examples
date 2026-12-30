<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { TextInput } from '@lilydesignsystem/svelte-headless';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';

  const s = assessment.data.dating;
</script>

<Fieldset legend="Step 3 of 4 — LMP &amp; menstrual cycle inputs">
  <p class="hint">
    Crown-rump length (CRL) ultrasound at 11–14 weeks supersedes LMP dating if discordant.
  </p>

  <Field label="First day of last menstrual period (LMP)" inputId="dating-lmpDate">
    <TextInput
      id="dating-lmpDate"
      label="First day of last menstrual period (LMP)"
      type="date"
      class="date-input"
      bind:value={s.lmpDate}
    />
  </Field>

  <Field label="Reference / assessment date" inputId="dating-referenceDate">
    <TextInput
      id="dating-referenceDate"
      label="Reference / assessment date"
      type="date"
      class="date-input"
      bind:value={s.referenceDate}
    />
  </Field>

  <Field label="Typical cycle length (days; standard = 28)" inputId="dating-cycleLengthDays">
    <NumberInput
      id="dating-cycleLengthDays"
      label="Typical cycle length (days; standard = 28)"
      min={21}
      max={45}
      step={1}
      bind:value={s.cycleLengthDays}
    />
  </Field>
</Fieldset>
