<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Select from '@lilydesignsystem/svelte-headless/Select';

  const s = assessment.data.dailyLiving;
</script>

<Fieldset legend="Step 3 of 5 — Daily Living activities (1–10)">
  <p class="hint">
    Score each activity based on what can be done safely, reliably, repeatedly, and in a reasonable
    time (&gt;50% of days).
  </p>

  <Field label="1. Preparing food" inputId="dailyLiving-preparingFood">
    <Select id="dailyLiving-preparingFood" label="1. Preparing food" bind:value={s.preparingFood}>
      <option value="">— Select —</option>
      <option value="0">0 — Independent without aids</option>
      <option value="2">2 — Needs aid, appliance, or prompting</option>
      <option value="4">4 — Needs supervision or physical assistance</option>
      <option value="8">8 — Cannot perform / needs full assistance</option>
    </Select>
  </Field>

  <Field label="2. Taking nutrition" inputId="dailyLiving-takingNutrition">
    <Select
      id="dailyLiving-takingNutrition"
      label="2. Taking nutrition"
      bind:value={s.takingNutrition}
    >
      <option value="">— Select —</option>
      <option value="0">0 — Independent without aids</option>
      <option value="2">2 — Needs aid, appliance, or prompting</option>
      <option value="4">4 — Needs supervision or physical assistance</option>
      <option value="8">8 — Cannot perform / needs full assistance</option>
    </Select>
  </Field>

  <Field
    label="3. Managing therapy or monitoring a health condition"
    inputId="dailyLiving-managingTherapy"
  >
    <Select
      id="dailyLiving-managingTherapy"
      label="3. Managing therapy or monitoring a health condition"
      bind:value={s.managingTherapy}
    >
      <option value="">— Select —</option>
      <option value="0">0 — Independent without aids</option>
      <option value="2">2 — Needs aid, appliance, or prompting</option>
      <option value="4">4 — Needs supervision or physical assistance</option>
      <option value="8">8 — Cannot perform / needs full assistance</option>
    </Select>
  </Field>

  <Field label="4. Washing and bathing" inputId="dailyLiving-washingBathing">
    <Select
      id="dailyLiving-washingBathing"
      label="4. Washing and bathing"
      bind:value={s.washingBathing}
    >
      <option value="">— Select —</option>
      <option value="0">0 — Independent without aids</option>
      <option value="2">2 — Needs aid, appliance, or prompting</option>
      <option value="4">4 — Needs supervision or physical assistance</option>
      <option value="8">8 — Cannot perform / needs full assistance</option>
    </Select>
  </Field>

  <Field label="5. Managing toilet needs or incontinence" inputId="dailyLiving-managingToilet">
    <Select
      id="dailyLiving-managingToilet"
      label="5. Managing toilet needs or incontinence"
      bind:value={s.managingToilet}
    >
      <option value="">— Select —</option>
      <option value="0">0 — Independent without aids</option>
      <option value="2">2 — Needs aid, appliance, or prompting</option>
      <option value="4">4 — Needs supervision or physical assistance</option>
      <option value="8">8 — Cannot perform / needs full assistance</option>
    </Select>
  </Field>

  <Field label="6. Dressing and undressing" inputId="dailyLiving-dressingUndressing">
    <Select
      id="dailyLiving-dressingUndressing"
      label="6. Dressing and undressing"
      bind:value={s.dressingUndressing}
    >
      <option value="">— Select —</option>
      <option value="0">0 — Independent without aids</option>
      <option value="2">2 — Needs aid, appliance, or prompting</option>
      <option value="4">4 — Needs supervision or physical assistance</option>
      <option value="8">8 — Cannot perform / needs full assistance</option>
    </Select>
  </Field>

  <Field label="7. Communicating verbally" inputId="dailyLiving-communicatingVerbally">
    <Select
      id="dailyLiving-communicatingVerbally"
      label="7. Communicating verbally"
      bind:value={s.communicatingVerbally}
    >
      <option value="">— Select —</option>
      <option value="0">0 — Independent without aids</option>
      <option value="2">2 — Needs aid, appliance, or prompting</option>
      <option value="4">4 — Needs supervision or physical assistance</option>
      <option value="8">8 — Cannot perform / needs full assistance</option>
    </Select>
  </Field>

  <Field
    label="8. Reading and understanding signs/symbols/words"
    inputId="dailyLiving-readingUnderstanding"
  >
    <Select
      id="dailyLiving-readingUnderstanding"
      label="8. Reading and understanding signs/symbols/words"
      bind:value={s.readingUnderstanding}
    >
      <option value="">— Select —</option>
      <option value="0">0 — Independent without aids</option>
      <option value="2">2 — Needs aid, appliance, or prompting</option>
      <option value="4">4 — Needs supervision or physical assistance</option>
      <option value="8">8 — Cannot perform / needs full assistance</option>
    </Select>
  </Field>

  <Field
    label="9. Engaging with other people face to face"
    inputId="dailyLiving-engagingFaceToFace"
  >
    <Select
      id="dailyLiving-engagingFaceToFace"
      label="9. Engaging with other people face to face"
      bind:value={s.engagingFaceToFace}
    >
      <option value="">— Select —</option>
      <option value="0">0 — Independent without aids</option>
      <option value="2">2 — Needs aid, appliance, or prompting</option>
      <option value="4">4 — Needs supervision or physical assistance</option>
      <option value="8">8 — Cannot perform / needs full assistance</option>
    </Select>
  </Field>

  <Field label="10. Making budgeting decisions" inputId="dailyLiving-budgetingDecisions">
    <Select
      id="dailyLiving-budgetingDecisions"
      label="10. Making budgeting decisions"
      bind:value={s.budgetingDecisions}
    >
      <option value="">— Select —</option>
      <option value="0">0 — Independent without aids</option>
      <option value="2">2 — Needs aid, appliance, or prompting</option>
      <option value="4">4 — Needs supervision or physical assistance</option>
      <option value="8">8 — Cannot perform / needs full assistance</option>
    </Select>
  </Field>
</Fieldset>
