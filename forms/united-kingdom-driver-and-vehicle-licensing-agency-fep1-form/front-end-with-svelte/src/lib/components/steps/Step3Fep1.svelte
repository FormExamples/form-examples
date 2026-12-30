<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.fep;
</script>

<Fieldset legend="Step 3 of 4 — DVLA FEP1 seizure &amp; licence criteria">
  <p class="hint">
    Assess Group 1 vs Group 2 statutory seizure-free periods and medication changes.
  </p>

  <Field label="Driving licence entitlement">
    <RadioGroup label="Driving licence entitlement">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="fep-licenceGroup"
          value="group-1"
          bind:group={s.licenceGroup}
        />
        Group 1 (car / motorcycle)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="fep-licenceGroup"
          value="group-2"
          bind:group={s.licenceGroup}
        />
        Group 2 (lorry / bus)
      </label>
    </RadioGroup>
  </Field>

  <Field label="Seizure classification &amp; recency" inputId="fep-seizureHistory">
    <Select
      id="fep-seizureHistory"
      label="Seizure classification &amp; recency"
      bind:value={s.seizureHistory}
    >
      <option value="">— Select —</option>
      <option value="seizure-free-over-12m">Seizure-free &gt; 12 months (on stable ASM)</option>
      <option value="asleep-only-pattern-over-1y">
        Established asleep-only seizures (&gt; 1 year pattern)
      </option>
      <option value="first-unprovoked-under-6m">
        First unprovoked seizure within past 6 months
      </option>
      <option value="established-epilepsy-seizure-under-12m">
        Established epilepsy with waking seizure within 12 months
      </option>
    </Select>
  </Field>

  <Field label="Active anti-seizure medication withdrawal/reduction within 6 months?">
    <RadioGroup label="Active anti-seizure medication withdrawal/reduction within 6 months?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="fep-medicationWithdrawalActive"
          value="no"
          bind:group={s.medicationWithdrawalActive}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="fep-medicationWithdrawalActive"
          value="yes"
          bind:group={s.medicationWithdrawalActive}
        />
        Yes
      </label>
    </RadioGroup>
  </Field>

  <Field label="Structural brain lesion or epileptiform EEG (recurrence risk &gt; 20%/yr)?">
    <RadioGroup label="Structural brain lesion or epileptiform EEG (recurrence risk &gt; 20%/yr)?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="fep-structuralBrainLesion"
          value="no"
          bind:group={s.structuralBrainLesion}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="fep-structuralBrainLesion"
          value="yes"
          bind:group={s.structuralBrainLesion}
        />
        Yes
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
