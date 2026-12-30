<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.obstetric;
</script>

<Fieldset legend="Step 5 of 6 — Obstetric &amp; symptom triggers">
  <p class="hint">
    Urine proteinuria, pain score, lochia/bleeding, and general maternal appearance.
  </p>

  <Field label="Urine proteinuria">
    <RadioGroup label="Urine proteinuria">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="obstetric-proteinuria"
          value="none-or-trace"
          bind:group={s.proteinuria}
        />
        None / trace / + (Green)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="obstetric-proteinuria"
          value="2-plus-or-more"
          bind:group={s.proteinuria}
        />
        ++ or greater (Yellow)
      </label>
    </RadioGroup>
  </Field>

  <Field label="Pain score (0–3)">
    <RadioGroup label="Pain score (0–3)">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="obstetric-painScore"
          value="0-1-mild"
          bind:group={s.painScore}
        />
        0–1 None / mild (Green)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="obstetric-painScore"
          value="2-3-severe"
          bind:group={s.painScore}
        />
        2–3 Moderate / severe (Yellow)
      </label>
    </RadioGroup>
  </Field>

  <Field label="Abnormal / offensive lochia or heavy bleeding?">
    <RadioGroup label="Abnormal / offensive lochia or heavy bleeding?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="obstetric-lochiaAbnormal"
          value="no"
          bind:group={s.lochiaAbnormal}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="obstetric-lochiaAbnormal"
          value="yes"
          bind:group={s.lochiaAbnormal}
        />
        Yes (Yellow)
      </label>
    </RadioGroup>
  </Field>

  <Field label="Does the woman look clinically unwell?">
    <RadioGroup label="Does the woman look clinically unwell?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="obstetric-looksUnwell"
          value="no"
          bind:group={s.looksUnwell}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="obstetric-looksUnwell"
          value="yes"
          bind:group={s.looksUnwell}
        />
        Yes (Yellow)
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
