<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';

  const s = assessment.data.warfarin;
</script>

<Fieldset legend="Step 3 of 4 — 6-month INR history &amp; latest INR">
  <p class="hint">
    Exclude first 6 weeks of warfarin initiation when calculating maintenance TTR per NICE NG196.
  </p>

  <Field label="Total INR tests over past 6 months" inputId="warfarin-totalInrTests">
    <NumberInput
      id="warfarin-totalInrTests"
      label="Total INR tests over past 6 months"
      min={1}
      max={100}
      step={1}
      bind:value={s.totalInrTests}
    />
  </Field>

  <Field label="Number of INR tests within target range" inputId="warfarin-testsInRange">
    <NumberInput
      id="warfarin-testsInRange"
      label="Number of INR tests within target range"
      min={0}
      max={100}
      step={1}
      bind:value={s.testsInRange}
    />
  </Field>

  <Field label="Most recent INR result" inputId="warfarin-latestInr">
    <NumberInput
      id="warfarin-latestInr"
      label="Most recent INR result"
      min={0.7}
      max={20.0}
      step={0.1}
      bind:value={s.latestInr}
    />
  </Field>
</Fieldset>
