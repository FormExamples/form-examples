<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.iadl;
</script>

<Fieldset legend="Step 3 of 4 — Lawton 8 IADL domains">
  <p class="hint">
    Choose the closest description; the published scale gives 1 point to some answers that still
    involve help.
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
        Operates the telephone on own initiative (1)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="iadl-telephone"
          value="assisted"
          bind:group={s.telephone}
        />
        Dials a few well-known numbers, or answers only (1)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="iadl-telephone"
          value="dependent"
          bind:group={s.telephone}
        />
        Does not use the telephone (0)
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
        Keeps house alone or with occasional heavy help (1)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="iadl-housekeeping"
          value="assisted"
          bind:group={s.housekeeping}
        />
        Does light tasks, or needs help with home maintenance (1)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="iadl-housekeeping"
          value="dependent"
          bind:group={s.housekeeping}
        />
        Does not take part in housekeeping (0)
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
        Does all own laundry (1)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="iadl-laundry"
          value="assisted"
          bind:group={s.laundry}
        />
        Launders small items only (1)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="iadl-laundry"
          value="dependent"
          bind:group={s.laundry}
        />
        All laundry is done by others (0)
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
        Travels independently, drives or arranges own taxi (1)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="iadl-transportation"
          value="assisted"
          bind:group={s.transportation}
        />
        Uses public transport when accompanied (1)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="iadl-transportation"
          value="dependent"
          bind:group={s.transportation}
        />
        Only taxi or car with help, or does not travel (0)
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
        Manages finances independently (1)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="iadl-finances"
          value="assisted"
          bind:group={s.finances}
        />
        Manages day-to-day purchases, needs help with banking (1)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="iadl-finances"
          value="dependent"
          bind:group={s.finances}
        />
        Cannot handle money (0)
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
