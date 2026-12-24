<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { DateInput, RadioGroup, TextInput } from '@lilydesignsystem/svelte-headless';

  const d = assessment.data.demographics;
  const sexOptions = ['male', 'female', 'other'] as const;
</script>

<Fieldset legend="Demographics">
  <p class="hint">Your details. Used to contextualise the PCL-5 score for clinical records.</p>

  <Field label="Given Name" required inputId="givenName">
    <TextInput id="givenName" label="Given name" required bind:value={d.givenName} />
  </Field>
  <Field label="Family Name" required inputId="familyName">
    <TextInput id="familyName" label="Family name" required bind:value={d.familyName} />
  </Field>
  <Field label="Date of Birth" required inputId="dob">
    <DateInput id="dob" label="Date of birth" required bind:value={d.dateOfBirth} />
  </Field>
  <Field label="Sex">
    <RadioGroup label="Sex">
      {#each sexOptions as opt (opt)}
        <label>
          <input type="radio" class="radio-input" name="sex" value={opt} bind:group={d.sex} />
          <span class="capitalize">{opt}</span>
        </label>
      {/each}
    </RadioGroup>
  </Field>
</Fieldset>
