<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.croup;
</script>

<Fieldset legend="Step 3 of 4 — Westley Croup 5 domains (0–17)">
  <p class="hint">Assess the child calmly without agitating the airway.</p>

  <Field label="Inspiratory stridor">
    <RadioGroup label="Inspiratory stridor">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="croup-stridor"
          value="0"
          bind:group={s.stridor}
        />
        0 — None
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="croup-stridor"
          value="1"
          bind:group={s.stridor}
        />
        1 — When agitated
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="croup-stridor"
          value="2"
          bind:group={s.stridor}
        />
        2 — At rest
      </label>
    </RadioGroup>
  </Field>

  <Field label="Chest wall retractions">
    <RadioGroup label="Chest wall retractions">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="croup-retractions"
          value="0"
          bind:group={s.retractions}
        />
        0 — None
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="croup-retractions"
          value="1"
          bind:group={s.retractions}
        />
        1 — Mild
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="croup-retractions"
          value="2"
          bind:group={s.retractions}
        />
        2 — Moderate
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="croup-retractions"
          value="3"
          bind:group={s.retractions}
        />
        3 — Severe
      </label>
    </RadioGroup>
  </Field>

  <Field label="Air entry">
    <RadioGroup label="Air entry">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="croup-airEntry"
          value="0"
          bind:group={s.airEntry}
        />
        0 — Normal
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="croup-airEntry"
          value="1"
          bind:group={s.airEntry}
        />
        1 — Decreased
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="croup-airEntry"
          value="2"
          bind:group={s.airEntry}
        />
        2 — Markedly decreased
      </label>
    </RadioGroup>
  </Field>

  <Field label="Cyanosis">
    <RadioGroup label="Cyanosis">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="croup-cyanosis"
          value="0"
          bind:group={s.cyanosis}
        />
        0 — None
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="croup-cyanosis"
          value="4"
          bind:group={s.cyanosis}
        />
        4 — With agitation
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="croup-cyanosis"
          value="5"
          bind:group={s.cyanosis}
        />
        5 — At rest
      </label>
    </RadioGroup>
  </Field>

  <Field label="Level of consciousness">
    <RadioGroup label="Level of consciousness">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="croup-consciousness"
          value="0"
          bind:group={s.consciousness}
        />
        0 — Normal (including sleep)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="croup-consciousness"
          value="5"
          bind:group={s.consciousness}
        />
        5 — Disoriented
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
