<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '#lib/components/ui/Fieldset.svelte';
  import TextInput from '#lib/components/ui/TextInput.svelte';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';
  import Select from '#lib/components/ui/Select.svelte';

  const h = assessment.data.sleepHabits;
</script>

<Fieldset title="Sleep Habits" description="Your typical sleep patterns over the past month">
  <TextInput
    label="What time do you usually go to bed?"
    name="usualBedtime"
    type="time"
    bind:value={h.usualBedtime}
    required
  />

  <TextInput
    label="What time do you usually wake up?"
    name="usualWakeTime"
    type="time"
    bind:value={h.usualWakeTime}
    required
  />

  <NumberInput
    label="How many minutes does it usually take you to fall asleep?"
    name="minutesToFallAsleep"
    bind:value={h.minutesToFallAsleep}
    unit="minutes"
    min={0}
    max={360}
    step={5}
    required
  />

  <NumberInput
    label="How many hours of actual sleep do you get per night?"
    name="hoursOfSleep"
    bind:value={h.hoursOfSleep}
    unit="hours"
    min={0}
    max={24}
    step={0.5}
    required
  />

  <Select
    label="How would you rate your overall sleep environment?"
    name="sleepEnvironment"
    options={[
      { value: 'excellent', label: 'Excellent - quiet, dark, comfortable' },
      { value: 'good', label: 'Good - mostly comfortable' },
      { value: 'fair', label: 'Fair - some issues with noise, light, or comfort' },
      { value: 'poor', label: 'Poor - significant issues affecting sleep' }
    ]}
    bind:value={h.sleepEnvironment}
    required
  />

  <Select
    label="During the past month, how would you rate your sleep quality overall?"
    name="overallSleepQuality"
    options={[
      { value: 'very-good', label: 'Very good' },
      { value: 'fairly-good', label: 'Fairly good' },
      { value: 'fairly-bad', label: 'Fairly bad' },
      { value: 'very-bad', label: 'Very bad' }
    ]}
    bind:value={h.overallSleepQuality}
    required
  />
</Fieldset>
