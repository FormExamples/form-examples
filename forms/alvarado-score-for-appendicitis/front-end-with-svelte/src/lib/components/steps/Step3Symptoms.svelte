<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.symptoms;
</script>

<Fieldset legend="Step 3 of 6 — Symptoms (MAN)">
  <p class="hint">Migration of pain, anorexia, and nausea/vomiting (+1 each).</p>

  <Field label="M — Migration of pain to the right iliac fossa?">
    <RadioGroup label="M — Migration of pain to the right iliac fossa?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="symptoms-migrationOfPain"
          value="no"
          bind:group={s.migrationOfPain}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="symptoms-migrationOfPain"
          value="yes"
          bind:group={s.migrationOfPain}
        />
        Yes (+1)
      </label>
    </RadioGroup>
  </Field>

  <Field label="A — Anorexia (loss of appetite)?">
    <RadioGroup label="A — Anorexia (loss of appetite)?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="symptoms-anorexia"
          value="no"
          bind:group={s.anorexia}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="symptoms-anorexia"
          value="yes"
          bind:group={s.anorexia}
        />
        Yes (+1)
      </label>
    </RadioGroup>
  </Field>

  <Field label="N — Nausea or vomiting?">
    <RadioGroup label="N — Nausea or vomiting?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="symptoms-nauseaOrVomiting"
          value="no"
          bind:group={s.nauseaOrVomiting}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="symptoms-nauseaOrVomiting"
          value="yes"
          bind:group={s.nauseaOrVomiting}
        />
        Yes (+1)
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
