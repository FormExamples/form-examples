<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import { purposeOptions } from '#lib/engine/validation-rules.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup, TextAreaInput } from '@lilydesignsystem/svelte-headless';

  const p = assessment.data.purposeOfRelease;
</script>

<Fieldset legend="Purpose of Release">
  <p class="hint">Indicate the reason for requesting the release of medical records.</p>

  <Field label="Purpose" required>
    <RadioGroup label="Purpose">
      {#each purposeOptions as opt (opt.value)}
        <label>
          <input
            type="radio"
            class="radio-input"
            name="purpose"
            value={opt.value}
            bind:group={p.purpose}
            required
          />
          {opt.label}
        </label>
      {/each}
    </RadioGroup>
  </Field>

  {#if p.purpose === 'other'}
    <Field label="Please provide details" inputId="otherDetails">
      <TextAreaInput
        autoResize
        id="otherDetails"
        label="Please provide details"
        placeholder="Describe the purpose of the records release..."
        bind:value={p.otherDetails}
      />
    </Field>
  {/if}
</Fieldset>
