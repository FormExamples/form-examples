<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import { STOP_BANG_ITEMS, stopBang } from '#lib/engine/utils.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import RadioGroup from '#lib/components/ui/RadioGroup.svelte';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';

  const sf = assessment.data.sleepFunctional;
  const yesNo = [
    { value: 'yes', label: 'Yes' },
    { value: 'no', label: 'No' }
  ];
  const sleepOptions = [
    { value: 'good', label: 'Good' },
    { value: 'fair', label: 'Fair' },
    { value: 'poor', label: 'Poor' }
  ];
  const functionalOptions = [
    { value: 'independent', label: 'Independent - able to perform all daily activities' },
    { value: 'limited', label: 'Limited - needs some assistance with daily activities' },
    { value: 'dependent', label: 'Dependent - needs significant assistance' }
  ];

  const osa = $derived(stopBang(sf));

  $effect(() => {
    assessment.data.sleepFunctional.stopBangScore = osa.score;
  });
</script>

<Fieldset legend="Sleep & Functional Status">
  <p class="hint">Sleep quality, OSA screening, and functional capacity.</p>

  <Field label="Sleep Quality" inputId="sleepQuality">
    <Select id="sleepQuality" label="Sleep quality" bind:value={sf.sleepQuality}>
      <option value="">-- Select --</option>
      {#each sleepOptions as opt (opt.value)}<option value={opt.value}>{opt.label}</option>{/each}
    </Select>
  </Field>

  <h3 class="step-subhead">STOP-Bang OSA Screening</h3>
  {#each STOP_BANG_ITEMS as q (q.key)}
    <Field label={q.question}>
      <RadioGroup label={q.question}>
        {#each yesNo as opt (opt.value)}
          <label>
            <input
              type="radio"
              class="radio-input"
              name={q.key}
              value={opt.value}
              bind:group={sf[q.key]}
            />
            {opt.label}
          </label>
        {/each}
      </RadioGroup>
    </Field>
  {/each}

  <Field label="STOP-Bang Score">
    <p class="static-value">{osa.label}</p>
  </Field>

  <Field label="Do you experience excessive daytime somnolence?">
    <RadioGroup label="Daytime somnolence">
      {#each yesNo as opt (opt.value)}
        <label>
          <input
            type="radio"
            class="radio-input"
            name="somnolence"
            value={opt.value}
            bind:group={sf.daytimeSomnolence}
          />
          {opt.label}
        </label>
      {/each}
    </RadioGroup>
  </Field>
  {#if sf.daytimeSomnolence === 'yes'}
    <Field label="Epworth Sleepiness Scale Score" inputId="epworth">
      <NumberInput
        id="epworth"
        label="Epworth score"
        min={0}
        max={24}
        bind:value={sf.epworthScore}
      />
    </Field>
  {/if}

  <Field label="Functional Status" inputId="functionalStatus">
    <Select id="functionalStatus" label="Functional status" bind:value={sf.functionalStatus}>
      <option value="">-- Select --</option>
      {#each functionalOptions as opt (opt.value)}<option value={opt.value}>
          {opt.label}
        </option>{/each}
    </Select>
  </Field>
</Fieldset>

<style>
  .step-subhead {
    font-size: 1rem;
    font-weight: 600;
    margin: 1.25rem 0 0.5rem;
  }
  .static-value {
    margin: 0;
    font-weight: 500;
  }
</style>
