<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.iadl;
</script>

<Fieldset legend="Step 3 of 4 — Lawton 8 IADL domains">
  <p class="hint">
    Score each instrumental activity as Independent (1) or Dependent / Needs assistance (0).
  </p>

  <Field label="1. Ability to use telephone">
    <RadioGroup label="1. Ability to use telephone">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="iadl-telephone"
          value="independent"
          bind:group={s.telephone}
        />
        Independent (1)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="iadl-telephone"
          value="dependent"
          bind:group={s.telephone}
        />
        Needs assistance / dependent (0)
      </label>
    </RadioGroup>
  </Field>

  <Field label="2. Shopping">
    <RadioGroup label="2. Shopping">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="iadl-shopping"
          value="independent"
          bind:group={s.shopping}
        />
        Independent (1)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="iadl-shopping"
          value="dependent"
          bind:group={s.shopping}
        />
        Needs assistance / dependent (0)
      </label>
    </RadioGroup>
  </Field>

  <Field label="3. Food preparation">
    <RadioGroup label="3. Food preparation">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="iadl-foodPreparation"
          value="independent"
          bind:group={s.foodPreparation}
        />
        Independent (1)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="iadl-foodPreparation"
          value="dependent"
          bind:group={s.foodPreparation}
        />
        Needs assistance / dependent (0)
      </label>
    </RadioGroup>
  </Field>

  <Field label="4. Housekeeping">
    <RadioGroup label="4. Housekeeping">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="iadl-housekeeping"
          value="independent"
          bind:group={s.housekeeping}
        />
        Independent (1)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="iadl-housekeeping"
          value="dependent"
          bind:group={s.housekeeping}
        />
        Needs assistance / dependent (0)
      </label>
    </RadioGroup>
  </Field>

  <Field label="5. Laundry">
    <RadioGroup label="5. Laundry">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="iadl-laundry"
          value="independent"
          bind:group={s.laundry}
        />
        Independent (1)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="iadl-laundry"
          value="dependent"
          bind:group={s.laundry}
        />
        Needs assistance / dependent (0)
      </label>
    </RadioGroup>
  </Field>

  <Field label="6. Mode of transportation">
    <RadioGroup label="6. Mode of transportation">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="iadl-transportation"
          value="independent"
          bind:group={s.transportation}
        />
        Independent (1)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="iadl-transportation"
          value="dependent"
          bind:group={s.transportation}
        />
        Needs assistance / dependent (0)
      </label>
    </RadioGroup>
  </Field>

  <Field label="7. Responsibility for own medications">
    <RadioGroup label="7. Responsibility for own medications">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="iadl-medications"
          value="independent"
          bind:group={s.medications}
        />
        Independent (1)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="iadl-medications"
          value="dependent"
          bind:group={s.medications}
        />
        Needs assistance / dependent (0)
      </label>
    </RadioGroup>
  </Field>

  <Field label="8. Ability to handle finances">
    <RadioGroup label="8. Ability to handle finances">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="iadl-finances"
          value="independent"
          bind:group={s.finances}
        />
        Independent (1)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="iadl-finances"
          value="dependent"
          bind:group={s.finances}
        />
        Needs assistance / dependent (0)
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
