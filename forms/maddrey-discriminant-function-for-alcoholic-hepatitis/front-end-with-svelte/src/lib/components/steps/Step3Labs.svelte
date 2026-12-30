<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';

  const s = assessment.data.labs;
</script>

<Fieldset legend="Step 3 of 4 — Coagulation, bilirubin &amp; infection screen">
  <p class="hint">
    Enter patient PT, laboratory control PT (seconds), serum bilirubin (µmol/L), and
    infection-screen status.
  </p>

  <Field label="Patient prothrombin time (seconds)" inputId="labs-patientPtSec">
    <NumberInput
      id="labs-patientPtSec"
      label="Patient prothrombin time (seconds)"
      min={8}
      max={120}
      step={0.1}
      bind:value={s.patientPtSec}
    />
  </Field>

  <Field label="Laboratory control PT (seconds)" inputId="labs-controlPtSec">
    <NumberInput
      id="labs-controlPtSec"
      label="Laboratory control PT (seconds)"
      min={8}
      max={20}
      step={0.1}
      bind:value={s.controlPtSec}
    />
  </Field>

  <Field
    label="Serum total bilirubin (µmol/L; divide by 17.1 for mg/dL)"
    inputId="labs-bilirubinUmolL"
  >
    <NumberInput
      id="labs-bilirubinUmolL"
      label="Serum total bilirubin (µmol/L; divide by 17.1 for mg/dL)"
      min={1}
      max={1500}
      step={0.5}
      bind:value={s.bilirubinUmolL}
    />
  </Field>

  <Field label="Active infection excluded (blood/urine cultures, CXR, ascitic tap if present)?">
    <RadioGroup
      label="Active infection excluded (blood/urine cultures, CXR, ascitic tap if present)?"
    >
      <label>
        <input
          type="radio"
          class="radio-input"
          name="labs-infectionScreened"
          value="yes"
          bind:group={s.infectionScreened}
        />
        Yes — infection screened
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="labs-infectionScreened"
          value="no"
          bind:group={s.infectionScreened}
        />
        No — screen pending
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
