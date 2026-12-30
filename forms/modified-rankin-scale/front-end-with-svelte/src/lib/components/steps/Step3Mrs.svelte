<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.mrs;
</script>

<Fieldset legend="Step 3 of 4 — Modified Rankin Scale grade">
  <p class="hint">
    Select the single grade (0–6) best describing global functional disability and the clinical
    timepoint.
  </p>

  <Field label="Modified Rankin Scale (mRS) grade" inputId="mrs-mrsGrade">
    <Select id="mrs-mrsGrade" label="Modified Rankin Scale (mRS) grade" bind:value={s.mrsGrade}>
      <option value="">— Select —</option>
      <option value="0">0 — No symptoms at all</option>
      <option value="1">1 — No significant disability despite symptoms</option>
      <option value="2">2 — Slight disability (independent in own affairs)</option>
      <option value="3">3 — Moderate disability (requires some help, walks unassisted)</option>
      <option value="4">
        4 — Moderately severe disability (unable to walk/attend bodily needs unassisted)
      </option>
      <option value="5">
        5 — Severe disability (bedridden, incontinent, constant nursing care)
      </option>
      <option value="6">6 — Dead</option>
    </Select>
  </Field>

  <Field label="Assessment timepoint">
    <RadioGroup label="Assessment timepoint">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="mrs-assessmentTimepoint"
          value="pre-morbid"
          bind:group={s.assessmentTimepoint}
        />
        Pre-morbid baseline
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="mrs-assessmentTimepoint"
          value="discharge"
          bind:group={s.assessmentTimepoint}
        />
        Hospital discharge
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="mrs-assessmentTimepoint"
          value="90-day-follow-up"
          bind:group={s.assessmentTimepoint}
        />
        90-day follow-up
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
