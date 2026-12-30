<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.asrs;
</script>

<Fieldset legend="Step 3 of 4 — WHO ASRS v1.1 Part A &amp; Part B summary">
  <p class="hint">Rate how you have felt and conducted yourself over the past 6 months.</p>

  <Field
    label="Part A Q1 — Trouble wrapping up final details of a project once challenging parts are done"
    inputId="asrs-a1WrapUpDetails"
  >
    <Select
      id="asrs-a1WrapUpDetails"
      label="Part A Q1 — Trouble wrapping up final details of a project once challenging parts are done"
      bind:value={s.a1WrapUpDetails}
    >
      <option value="">— Select —</option>
      <option value="never">Never</option>
      <option value="rarely">Rarely</option>
      <option value="sometimes">Sometimes</option>
      <option value="often">Often</option>
      <option value="very-often">Very Often</option>
    </Select>
  </Field>

  <Field
    label="Part A Q2 — Difficulty getting things in order for tasks requiring organization"
    inputId="asrs-a2Organization"
  >
    <Select
      id="asrs-a2Organization"
      label="Part A Q2 — Difficulty getting things in order for tasks requiring organization"
      bind:value={s.a2Organization}
    >
      <option value="">— Select —</option>
      <option value="never">Never</option>
      <option value="rarely">Rarely</option>
      <option value="sometimes">Sometimes</option>
      <option value="often">Often</option>
      <option value="very-often">Very Often</option>
    </Select>
  </Field>

  <Field
    label="Part A Q3 — Problems remembering appointments or obligations"
    inputId="asrs-a3Appointments"
  >
    <Select
      id="asrs-a3Appointments"
      label="Part A Q3 — Problems remembering appointments or obligations"
      bind:value={s.a3Appointments}
    >
      <option value="">— Select —</option>
      <option value="never">Never</option>
      <option value="rarely">Rarely</option>
      <option value="sometimes">Sometimes</option>
      <option value="often">Often</option>
      <option value="very-often">Very Often</option>
    </Select>
  </Field>

  <Field
    label="Part A Q4 — Avoid or delay starting tasks that require a lot of thought"
    inputId="asrs-a4AvoidThoughtTasks"
  >
    <Select
      id="asrs-a4AvoidThoughtTasks"
      label="Part A Q4 — Avoid or delay starting tasks that require a lot of thought"
      bind:value={s.a4AvoidThoughtTasks}
    >
      <option value="">— Select —</option>
      <option value="never">Never</option>
      <option value="rarely">Rarely</option>
      <option value="sometimes">Sometimes</option>
      <option value="often">Often</option>
      <option value="very-often">Very Often</option>
    </Select>
  </Field>

  <Field
    label="Part A Q5 — Fidget or squirm with hands or feet when sitting for a long time"
    inputId="asrs-a5Fidget"
  >
    <Select
      id="asrs-a5Fidget"
      label="Part A Q5 — Fidget or squirm with hands or feet when sitting for a long time"
      bind:value={s.a5Fidget}
    >
      <option value="">— Select —</option>
      <option value="never">Never</option>
      <option value="rarely">Rarely</option>
      <option value="sometimes">Sometimes</option>
      <option value="often">Often</option>
      <option value="very-often">Very Often</option>
    </Select>
  </Field>

  <Field
    label="Part A Q6 — Feel overly active and compelled to do things, as if driven by a motor"
    inputId="asrs-a6OverlyActive"
  >
    <Select
      id="asrs-a6OverlyActive"
      label="Part A Q6 — Feel overly active and compelled to do things, as if driven by a motor"
      bind:value={s.a6OverlyActive}
    >
      <option value="">— Select —</option>
      <option value="never">Never</option>
      <option value="rarely">Rarely</option>
      <option value="sometimes">Sometimes</option>
      <option value="often">Often</option>
      <option value="very-often">Very Often</option>
    </Select>
  </Field>

  <Field label="Part B additional symptom count (Questions 7–18 in shaded boxes)">
    <RadioGroup label="Part B additional symptom count (Questions 7–18 in shaded boxes)">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="asrs-partBShadedCount"
          value="0-to-3"
          bind:group={s.partBShadedCount}
        />
        0–3 shaded items
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="asrs-partBShadedCount"
          value="4-to-7"
          bind:group={s.partBShadedCount}
        />
        4–7 shaded items
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="asrs-partBShadedCount"
          value="8-to-12"
          bind:group={s.partBShadedCount}
        />
        8–12 shaded items (high symptom burden)
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
