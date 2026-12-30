<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';

  const s = assessment.data.ra;
</script>

<Fieldset legend="Step 3 of 4 — 28-joint counts, ESR &amp; Patient Global VAS">
  <p class="hint">
    Enter 28-joint tender/swollen counts, ESR (mm/hr), and patient global health assessment (0–100
    mm).
  </p>

  <Field label="Tender joint count (0–28)" inputId="ra-tenderJointCount28">
    <NumberInput
      id="ra-tenderJointCount28"
      label="Tender joint count (0–28)"
      min={0}
      max={28}
      step={1}
      bind:value={s.tenderJointCount28}
    />
  </Field>

  <Field label="Swollen joint count (0–28)" inputId="ra-swollenJointCount28">
    <NumberInput
      id="ra-swollenJointCount28"
      label="Swollen joint count (0–28)"
      min={0}
      max={28}
      step={1}
      bind:value={s.swollenJointCount28}
    />
  </Field>

  <Field label="ESR (mm/hr)" inputId="ra-esrMmHr">
    <NumberInput
      id="ra-esrMmHr"
      label="ESR (mm/hr)"
      min={1}
      max={200}
      step={1}
      bind:value={s.esrMmHr}
    />
  </Field>

  <Field label="Patient Global Health VAS (0–100 mm)" inputId="ra-patientGlobalVasMm">
    <NumberInput
      id="ra-patientGlobalVasMm"
      label="Patient Global Health VAS (0–100 mm)"
      min={0}
      max={100}
      step={1}
      bind:value={s.patientGlobalVasMm}
    />
  </Field>
</Fieldset>
