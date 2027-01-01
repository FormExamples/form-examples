<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';

  const s = assessment.data.doppler;
</script>

<Fieldset legend="Step 3 of 4 — Brachial &amp; ankle Doppler pressures (mmHg)">
  <p class="hint">
    Rest patient supine for 10 minutes; enter highest ipsilateral dorsalis pedis or posterior tibial
    systolic pressure.
  </p>

  <Field label="Left brachial systolic BP (mmHg)" inputId="doppler-leftBrachialMmHg">
    <NumberInput
      id="doppler-leftBrachialMmHg"
      label="Left brachial systolic BP (mmHg)"
      min={40}
      max={300}
      step={1}
      bind:value={s.leftBrachialMmHg}
    />
  </Field>

  <Field label="Right brachial systolic BP (mmHg)" inputId="doppler-rightBrachialMmHg">
    <NumberInput
      id="doppler-rightBrachialMmHg"
      label="Right brachial systolic BP (mmHg)"
      min={40}
      max={300}
      step={1}
      bind:value={s.rightBrachialMmHg}
    />
  </Field>

  <Field
    label="Highest ipsilateral ankle (DP or PT) systolic BP (mmHg)"
    inputId="doppler-highestAnkleMmHg"
  >
    <NumberInput
      id="doppler-highestAnkleMmHg"
      label="Highest ipsilateral ankle (DP or PT) systolic BP (mmHg)"
      min={0}
      max={300}
      step={1}
      bind:value={s.highestAnkleMmHg}
    />
  </Field>
</Fieldset>
