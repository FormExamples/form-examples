<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.orbit;
</script>

<Fieldset legend="Step 3 of 4 — ORBIT bleeding predictors (0–7)">
  <p class="hint">
    Assess each ORBIT bleeding-risk factor before starting or reviewing anticoagulation.
  </p>

  <Field label="O — Older age (&gt;= 75 years)">
    <RadioGroup label="O — Older age (&gt;= 75 years)">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="orbit-olderAge75"
          value="no"
          bind:group={s.olderAge75}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="orbit-olderAge75"
          value="yes"
          bind:group={s.olderAge75}
        />
        Yes (+1)
      </label>
    </RadioGroup>
  </Field>

  <Field
    label="R — Reduced haemoglobin (&lt;13 g/dL men, &lt;12 g/dL women), haematocrit, or history of anaemia"
  >
    <RadioGroup
      label="R — Reduced haemoglobin (&lt;13 g/dL men, &lt;12 g/dL women), haematocrit, or history of anaemia"
    >
      <label>
        <input
          type="radio"
          class="radio-input"
          name="orbit-reducedHbAnaemia"
          value="no"
          bind:group={s.reducedHbAnaemia}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="orbit-reducedHbAnaemia"
          value="yes"
          bind:group={s.reducedHbAnaemia}
        />
        Yes (+2)
      </label>
    </RadioGroup>
  </Field>

  <Field label="B — Bleeding history (GI, intracranial, or major haemorrhagic event)">
    <RadioGroup label="B — Bleeding history (GI, intracranial, or major haemorrhagic event)">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="orbit-bleedingHistory"
          value="no"
          bind:group={s.bleedingHistory}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="orbit-bleedingHistory"
          value="yes"
          bind:group={s.bleedingHistory}
        />
        Yes (+2)
      </label>
    </RadioGroup>
  </Field>

  <Field label="I — Insufficient kidney function (eGFR &lt; 60 mL/min/1.73m²)">
    <RadioGroup label="I — Insufficient kidney function (eGFR &lt; 60 mL/min/1.73m²)">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="orbit-insufficientKidney"
          value="no"
          bind:group={s.insufficientKidney}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="orbit-insufficientKidney"
          value="yes"
          bind:group={s.insufficientKidney}
        />
        Yes (+1)
      </label>
    </RadioGroup>
  </Field>

  <Field
    label="T — Treatment with antiplatelet agent (aspirin, clopidogrel, prasugrel, ticagrelor)"
  >
    <RadioGroup
      label="T — Treatment with antiplatelet agent (aspirin, clopidogrel, prasugrel, ticagrelor)"
    >
      <label>
        <input
          type="radio"
          class="radio-input"
          name="orbit-antiplateletTherapy"
          value="no"
          bind:group={s.antiplateletTherapy}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="orbit-antiplateletTherapy"
          value="yes"
          bind:group={s.antiplateletTherapy}
        />
        Yes (+1)
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
