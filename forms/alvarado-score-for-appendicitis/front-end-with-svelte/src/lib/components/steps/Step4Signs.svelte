<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.signs;
</script>

<Fieldset legend="Step 4 of 6 — Clinical signs (TRE)">
  <p class="hint">RLQ tenderness (+2), rebound tenderness (+1), and fever &gt;=37.3 C (+1).</p>

  <Field label="T — Tenderness in right lower quadrant (RIF)?">
    <RadioGroup label="T — Tenderness in right lower quadrant (RIF)?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="signs-rlqTenderness"
          value="no"
          bind:group={s.rlqTenderness}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="signs-rlqTenderness"
          value="yes"
          bind:group={s.rlqTenderness}
        />
        Yes (+2)
      </label>
    </RadioGroup>
  </Field>

  <Field label="R — Rebound tenderness?">
    <RadioGroup label="R — Rebound tenderness?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="signs-reboundTenderness"
          value="no"
          bind:group={s.reboundTenderness}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="signs-reboundTenderness"
          value="yes"
          bind:group={s.reboundTenderness}
        />
        Yes (+1)
      </label>
    </RadioGroup>
  </Field>

  <Field label="E — Elevated temperature (&gt;= 37.3 C)?">
    <RadioGroup label="E — Elevated temperature (&gt;= 37.3 C)?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="signs-elevatedTemperature"
          value="no"
          bind:group={s.elevatedTemperature}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="signs-elevatedTemperature"
          value="yes"
          bind:group={s.elevatedTemperature}
        />
        Yes (+1)
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
