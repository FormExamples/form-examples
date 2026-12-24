<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const g = assessment.data.gaitAssessment;
  const score01 = [
    { value: '0', label: '0' },
    { value: '1', label: '1' }
  ];
  const score02 = [
    { value: '0', label: '0' },
    { value: '1', label: '1' },
    { value: '2', label: '2' }
  ];

  function toTinettiScore(val: string): 0 | 1 | 2 | null {
    if (val === '') return null;
    return Number(val) as 0 | 1 | 2;
  }
  function fromTinettiScore(val: 0 | 1 | 2 | null): string {
    return val === null ? '' : String(val);
  }

  const items: {
    name: string;
    label: string;
    opts: typeof score01;
    binding:
      | 'initiationOfGait'
      | 'stepLength'
      | 'leftStepLength'
      | 'stepHeight'
      | 'leftStepHeight'
      | 'stepSymmetry'
      | 'stepContinuity'
      | 'path'
      | 'trunk'
      | 'walkingStance';
  }[] = [
    {
      name: 'initiationOfGait',
      label: '1. Initiation of Gait (0 = hesitancy, 1 = no hesitancy)',
      opts: score01,
      binding: 'initiationOfGait'
    },
    {
      name: 'stepLength',
      label: '2. Step Length (right foot passes left) (0 = does not pass, 1 = passes)',
      opts: score01,
      binding: 'stepLength'
    },
    {
      name: 'leftStepLength',
      label: '3. Step Length (left foot passes right) (0 = does not pass, 1 = passes)',
      opts: score01,
      binding: 'leftStepLength'
    },
    {
      name: 'stepHeight',
      label: '4. Step Height (right foot clears floor) (0 = does not clear, 1 = clears)',
      opts: score01,
      binding: 'stepHeight'
    },
    {
      name: 'leftStepHeight',
      label: '5. Step Height (left foot clears floor) (0 = does not clear, 1 = clears)',
      opts: score01,
      binding: 'leftStepHeight'
    },
    {
      name: 'stepSymmetry',
      label: '6. Step Symmetry (0 = unequal, 1 = equal)',
      opts: score01,
      binding: 'stepSymmetry'
    },
    {
      name: 'stepContinuity',
      label: '7. Step Continuity (0 = stopping, 1 = continuous)',
      opts: score01,
      binding: 'stepContinuity'
    },
    {
      name: 'path',
      label: '8. Path (0 = marked deviation, 1 = mild/uses aid, 2 = straight)',
      opts: score02,
      binding: 'path'
    },
    {
      name: 'trunk',
      label: '9. Trunk (0 = marked sway, 1 = no sway but flexion, 2 = no sway)',
      opts: score02,
      binding: 'trunk'
    },
    {
      name: 'walkingStance',
      label: '10. Walking Stance (0 = heels apart, 1 = heels touching)',
      opts: score01,
      binding: 'walkingStance'
    }
  ];

  // Read and write the store itself: a local copy would show a restored draft as
  // blank, then overwrite it.
  function setValue(binding: (typeof items)[number]['binding'], v: string) {
    g[binding] = toTinettiScore(v);
  }
  function getValue(binding: (typeof items)[number]['binding']): string {
    return fromTinettiScore(g[binding]);
  }
</script>

<Fieldset legend="Gait Assessment (Tinetti)">
  <p class="hint">Tinetti Gait Test - 10 items, maximum 12 points.</p>

  {#each items as item (item.name)}
    <Field label={item.label}>
      <RadioGroup label={item.label}>
        {#each item.opts as opt (opt.value)}
          <label>
            <input
              type="radio"
              class="radio-input"
              name={item.name}
              value={opt.value}
              checked={getValue(item.binding) === opt.value}
              onchange={() => setValue(item.binding, opt.value)}
            />
            {opt.label}
          </label>
        {/each}
      </RadioGroup>
    </Field>
  {/each}
</Fieldset>
