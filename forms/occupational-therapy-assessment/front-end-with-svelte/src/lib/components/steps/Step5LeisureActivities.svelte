<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup, TextAreaInput } from '@lilydesignsystem/svelte-headless';

  const l = assessment.data.leisureActivities;

  const difficultyOptions = [
    { value: 'none', label: 'No difficulty' },
    { value: 'some', label: 'Some difficulty' },
    { value: 'significant', label: 'Significant difficulty' },
    { value: 'unable', label: 'Unable to perform' }
  ];

  const areas = [
    {
      key: 'quietRecreation',
      label: 'Quiet Recreation',
      desc: 'Reading, crafts, puzzles, watching TV, hobbies'
    },
    {
      key: 'activeRecreation',
      label: 'Active Recreation',
      desc: 'Sports, exercise, gardening, walking, physical activities'
    },
    {
      key: 'socialParticipation',
      label: 'Social Participation',
      desc: 'Visiting friends/family, community events, social gatherings'
    }
  ] as const;
</script>

<Fieldset legend="Leisure Activities">
  <p class="hint">Assess your ability to participate in leisure and social activities.</p>

  {#each areas as area (area.key)}
    <Field label={area.label} description={area.desc} required>
      <RadioGroup label={`${area.label} difficulty`}>
        {#each difficultyOptions as opt (opt.value)}
          <label>
            <input
              type="radio"
              class="radio-input"
              name={`${area.key}Difficulty`}
              value={opt.value}
              bind:group={l[area.key].difficulty}
              required
            />{opt.label}
          </label>
        {/each}
      </RadioGroup>
    </Field>
    <Field label={`${area.label} details`} inputId={`${area.key}Details`}>
      <TextAreaInput
        autoResize
        id={`${area.key}Details`}
        label={`${area.label} details`}
        rows={2}
        placeholder="Describe any specific difficulties..."
        bind:value={l[area.key].details}
      />
    </Field>
  {/each}
</Fieldset>
