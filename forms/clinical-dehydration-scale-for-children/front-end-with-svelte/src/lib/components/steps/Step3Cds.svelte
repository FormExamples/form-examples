<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.cds;
</script>

<Fieldset legend="Step 3 of 4 — Clinical Dehydration Scale (0–8)">
  <p class="hint">Score each clinical examination sign from 0 to 2.</p>

  <Field label="General appearance">
    <RadioGroup label="General appearance">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="cds-generalAppearance"
          value="0"
          bind:group={s.generalAppearance}
        />
        0 — Normal
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="cds-generalAppearance"
          value="1"
          bind:group={s.generalAppearance}
        />
        1 — Thirsty, restless, or lethargic but irritable when touched
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="cds-generalAppearance"
          value="2"
          bind:group={s.generalAppearance}
        />
        2 — Drowsy, limp, cold, sweaty, or comatose
      </label>
    </RadioGroup>
  </Field>

  <Field label="Eyes">
    <RadioGroup label="Eyes">
      <label>
        <input type="radio" class="radio-input" name="cds-eyes" value="0" bind:group={s.eyes} />
        0 — Normal
      </label>
      <label>
        <input type="radio" class="radio-input" name="cds-eyes" value="1" bind:group={s.eyes} />
        1 — Slightly sunken
      </label>
      <label>
        <input type="radio" class="radio-input" name="cds-eyes" value="2" bind:group={s.eyes} />
        2 — Very sunken
      </label>
    </RadioGroup>
  </Field>

  <Field label="Mucous membranes (tongue)">
    <RadioGroup label="Mucous membranes (tongue)">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="cds-mucousMembranes"
          value="0"
          bind:group={s.mucousMembranes}
        />
        0 — Moist
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="cds-mucousMembranes"
          value="1"
          bind:group={s.mucousMembranes}
        />
        1 — Sticky
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="cds-mucousMembranes"
          value="2"
          bind:group={s.mucousMembranes}
        />
        2 — Dry
      </label>
    </RadioGroup>
  </Field>

  <Field label="Tears">
    <RadioGroup label="Tears">
      <label>
        <input type="radio" class="radio-input" name="cds-tears" value="0" bind:group={s.tears} />
        0 — Tears present
      </label>
      <label>
        <input type="radio" class="radio-input" name="cds-tears" value="1" bind:group={s.tears} />
        1 — Decreased tears
      </label>
      <label>
        <input type="radio" class="radio-input" name="cds-tears" value="2" bind:group={s.tears} />
        2 — Absent tears
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
