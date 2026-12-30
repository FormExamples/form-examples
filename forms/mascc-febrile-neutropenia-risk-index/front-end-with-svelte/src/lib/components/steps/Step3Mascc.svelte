<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.mascc;
</script>

<Fieldset legend="Step 3 of 4 — MASCC 7 criteria (0–26; higher = lower risk)">
  <p class="hint">
    Give first empirical antibiotic within 1 hour of presentation regardless of MASCC calculation.
  </p>

  <Field label="Burden of febrile neutropenia symptoms">
    <RadioGroup label="Burden of febrile neutropenia symptoms">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="mascc-burdenOfIllness"
          value="no-or-mild"
          bind:group={s.burdenOfIllness}
        />
        No or mild symptoms (+5)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="mascc-burdenOfIllness"
          value="moderate"
          bind:group={s.burdenOfIllness}
        />
        Moderate symptoms (+3)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="mascc-burdenOfIllness"
          value="severe-or-moribund"
          bind:group={s.burdenOfIllness}
        />
        Severe symptoms or moribund (0)
      </label>
    </RadioGroup>
  </Field>

  <Field label="No hypotension (SBP &gt; 90 mmHg)">
    <RadioGroup label="No hypotension (SBP &gt; 90 mmHg)">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="mascc-noHypotension"
          value="yes"
          bind:group={s.noHypotension}
        />
        Yes — normotensive (+5)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="mascc-noHypotension"
          value="no"
          bind:group={s.noHypotension}
        />
        No — hypotensive (0)
      </label>
    </RadioGroup>
  </Field>

  <Field label="No COPD">
    <RadioGroup label="No COPD">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="mascc-noCopd"
          value="yes"
          bind:group={s.noCopd}
        />
        Yes — no COPD (+4)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="mascc-noCopd"
          value="no"
          bind:group={s.noCopd}
        />
        No — has COPD (0)
      </label>
    </RadioGroup>
  </Field>

  <Field label="Solid tumour OR haematologic malignancy with no prior fungal infection">
    <RadioGroup label="Solid tumour OR haematologic malignancy with no prior fungal infection">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="mascc-solidTumourOrNoFungal"
          value="yes"
          bind:group={s.solidTumourOrNoFungal}
        />
        Yes (+4)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="mascc-solidTumourOrNoFungal"
          value="no"
          bind:group={s.solidTumourOrNoFungal}
        />
        No (0)
      </label>
    </RadioGroup>
  </Field>

  <Field label="No dehydration requiring IV fluids">
    <RadioGroup label="No dehydration requiring IV fluids">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="mascc-noDehydrationIv"
          value="yes"
          bind:group={s.noDehydrationIv}
        />
        Yes — no dehydration (+3)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="mascc-noDehydrationIv"
          value="no"
          bind:group={s.noDehydrationIv}
        />
        No — dehydrated (0)
      </label>
    </RadioGroup>
  </Field>

  <Field label="Outpatient status at fever onset">
    <RadioGroup label="Outpatient status at fever onset">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="mascc-outpatientStatus"
          value="yes"
          bind:group={s.outpatientStatus}
        />
        Yes — outpatient (+3)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="mascc-outpatientStatus"
          value="no"
          bind:group={s.outpatientStatus}
        />
        No — inpatient (0)
      </label>
    </RadioGroup>
  </Field>

  <Field label="Age &lt; 60 years">
    <RadioGroup label="Age &lt; 60 years">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="mascc-ageUnder60"
          value="yes"
          bind:group={s.ageUnder60}
        />
        Yes — age &lt; 60 (+2)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="mascc-ageUnder60"
          value="no"
          bind:group={s.ageUnder60}
        />
        No — age &gt;= 60 (0)
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
