<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '#lib/components/ui/Fieldset.svelte';
  import Select from '#lib/components/ui/Select.svelte';
  import RadioGroup from '#lib/components/ui/RadioGroup.svelte';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';

  const m = assessment.data.manualHandling;
  const yesNo = [
    { value: 'yes', label: 'Yes' },
    { value: 'no', label: 'No' }
  ];
</script>

<Fieldset title="Manual Handling" description="Lifting, carrying, pushing and pulling tasks">
  <Select
    label="How often do you lift objects?"
    name="liftFreq"
    options={[
      { value: 'none', label: 'None' },
      { value: 'occasional', label: 'Occasional (a few times per shift)' },
      { value: 'frequent', label: 'Frequent (regularly throughout shift)' },
      { value: 'constant', label: 'Constant (most of the shift)' }
    ]}
    bind:value={m.liftingFrequency}
  />

  <NumberInput
    label="Typical load weight"
    name="loadWeight"
    bind:value={m.loadWeightKg}
    min={0}
    max={200}
    unit="kg"
  />

  <NumberInput
    label="Typical carry distance"
    name="carryDist"
    bind:value={m.carryDistanceMetres}
    min={0}
    max={500}
    unit="metres"
  />

  <RadioGroup
    label="Is there shock, or a rapid build-up of force?"
    name="shockForce"
    options={yesNo}
    bind:value={m.shockForce}
  />

  <Select
    label="Coupling (grip on the load or tool)"
    name="couplingQuality"
    options={[
      { value: 'good', label: 'Good: a well-fitting handle and a mid-range power grip' },
      {
        value: 'fair',
        label: 'Fair: hand hold acceptable but not ideal, or held with another body part'
      },
      { value: 'poor', label: 'Poor: hand hold not acceptable, although possible' },
      { value: 'unacceptable', label: 'Unacceptable: awkward or unsafe grip, or no handles' }
    ]}
    bind:value={m.couplingQuality}
  />

  <Select
    label="Push/pull forces required"
    name="pushPull"
    options={[
      { value: 'none', label: 'None' },
      { value: 'light', label: 'Light' },
      { value: 'moderate', label: 'Moderate' },
      { value: 'heavy', label: 'Heavy' }
    ]}
    bind:value={m.pushPullForces}
  />

  <RadioGroup
    label="Is team lifting available when needed?"
    name="teamLift"
    options={yesNo}
    bind:value={m.teamLifting}
  />

  <RadioGroup
    label="Are mechanical aids available (trolleys, hoists, etc.)?"
    name="mechAids"
    options={yesNo}
    bind:value={m.mechanicalAidsAvailable}
  />
</Fieldset>
