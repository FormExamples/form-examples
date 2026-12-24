<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup, TextAreaInput } from '@lilydesignsystem/svelte-headless';

  const im = assessment.data.immunizationStatus;
  const yesNo = [
    { value: 'yes', label: 'Yes' },
    { value: 'no', label: 'No' }
  ];
</script>

<Fieldset legend="Immunization Status">
  <p class="hint">Vaccination record and any concerns.</p>

  <Field label="Are the child's immunizations up to date?" required>
    <RadioGroup label="Immunizations up to date">
      {#each yesNo as opt (opt.value)}
        <label>
          <input
            type="radio"
            class="radio-input"
            name="upToDate"
            value={opt.value}
            bind:group={im.upToDate}
            required
          />
          {opt.label}
        </label>
      {/each}
    </RadioGroup>
  </Field>
  {#if im.upToDate === 'no'}
    <Field label="Which vaccinations are missing?" inputId="missingVacc">
      <TextAreaInput
        autoResize
        id="missingVacc"
        label="Missing vaccinations"
        rows={3}
        bind:value={im.missingVaccinations}
      />
    </Field>
  {/if}

  <Field label="Has the child had any adverse reactions to vaccinations?">
    <RadioGroup label="Adverse reactions">
      {#each yesNo as opt (opt.value)}
        <label>
          <input
            type="radio"
            class="radio-input"
            name="adverseReactions"
            value={opt.value}
            bind:group={im.adverseReactions}
          />
          {opt.label}
        </label>
      {/each}
    </RadioGroup>
  </Field>
  {#if im.adverseReactions === 'yes'}
    <Field label="Please describe the adverse reaction(s)" inputId="adverseDetails">
      <TextAreaInput
        autoResize
        id="adverseDetails"
        label="Adverse reaction details"
        rows={3}
        bind:value={im.adverseReactionDetails}
      />
    </Field>
  {/if}

  <Field label="Are there any vaccination exemptions?">
    <RadioGroup label="Vaccination exemptions">
      {#each yesNo as opt (opt.value)}
        <label>
          <input
            type="radio"
            class="radio-input"
            name="exemptions"
            value={opt.value}
            bind:group={im.exemptions}
          />
          {opt.label}
        </label>
      {/each}
    </RadioGroup>
  </Field>
  {#if im.exemptions === 'yes'}
    <Field label="Please describe the exemption(s)" inputId="exemptionDetails">
      <TextAreaInput
        autoResize
        id="exemptionDetails"
        label="Exemption details"
        rows={3}
        bind:value={im.exemptionDetails}
      />
    </Field>
  {/if}
</Fieldset>
