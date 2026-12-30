<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.orders;
</script>

<Fieldset legend="Step 3 of 5 — Sections A–C — Portable medical orders">
  <p class="hint">Attempt CPR in Section A requires Full Treatment in Section B.</p>

  <Field label="Section A — Cardiopulmonary Resuscitation (when pulseless and apnoeic)">
    <RadioGroup label="Section A — Cardiopulmonary Resuscitation (when pulseless and apnoeic)">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="orders-cprOrder"
          value="attempt-cpr"
          bind:group={s.cprOrder}
        />
        Attempt Resuscitation / CPR (requires Full Treatment in Section B)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="orders-cprOrder"
          value="dnr"
          bind:group={s.cprOrder}
        />
        Do Not Attempt Resuscitation / DNR
      </label>
    </RadioGroup>
  </Field>

  <Field label="Section B — Initial Treatment Orders (when patient has pulse and/or is breathing)">
    <RadioGroup
      label="Section B — Initial Treatment Orders (when patient has pulse and/or is breathing)"
    >
      <label>
        <input
          type="radio"
          class="radio-input"
          name="orders-medicalInterventions"
          value="full-treatment"
          bind:group={s.medicalInterventions}
        />
        Full Treatment (ICU, intubation, mechanical ventilation)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="orders-medicalInterventions"
          value="selective-treatment"
          bind:group={s.medicalInterventions}
        />
        Selective Treatment (hospital/IV meds, avoid intubation/ICU)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="orders-medicalInterventions"
          value="comfort-focused"
          bind:group={s.medicalInterventions}
        />
        Comfort-Focused Treatment (symptom relief, transfer only if comfort needs unmet)
      </label>
    </RadioGroup>
  </Field>

  <Field
    label="Section C — Artificially Administered Nutrition (always offer oral food/fluids if tolerated)"
  >
    <RadioGroup
      label="Section C — Artificially Administered Nutrition (always offer oral food/fluids if tolerated)"
    >
      <label>
        <input
          type="radio"
          class="radio-input"
          name="orders-artificialNutrition"
          value="long-term"
          bind:group={s.artificialNutrition}
        />
        Long-term artificial nutrition
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="orders-artificialNutrition"
          value="trial-period"
          bind:group={s.artificialNutrition}
        />
        Trial period of artificial nutrition
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="orders-artificialNutrition"
          value="none"
          bind:group={s.artificialNutrition}
        />
        No artificial nutrition by tube
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
