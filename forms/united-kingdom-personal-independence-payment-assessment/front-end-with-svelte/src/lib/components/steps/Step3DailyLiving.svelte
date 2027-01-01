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
      <option value="0">0 — Can prepare and cook a simple meal unaided</option>
      <option value="2">
        2 — Needs an aid or appliance, or prompting, or can only cook using a microwave
      </option>
      <option value="4">4 — Needs supervision or assistance</option>
      <option value="8">8 — Cannot prepare and cook food</option>
    </Select>
  </Field>

  <Field label="2. Taking nutrition" inputId="dailyLiving-takingNutrition">
    <Select
      id="dailyLiving-takingNutrition"
      label="2. Taking nutrition"
      bind:value={s.takingNutrition}
    >
      <option value="">— Select —</option>
      <option value="0">0 — Can take nutrition unaided</option>
      <option value="2">
        2 — Needs an aid or appliance, supervision, help cutting up food, or a therapeutic source
      </option>
      <option value="4">4 — Needs prompting</option>
      <option value="6">6 — Needs help to manage a therapeutic source</option>
      <option value="10">
        10 — Cannot convey food and drink to their mouth without another person
      </option>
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
      <option value="0">0 — No medication, therapy or monitoring, or manages it unaided</option>
      <option value="1">
        1 — Needs an aid or appliance, or help to manage medication or monitor a condition
      </option>
      <option value="2">2 — Needs help with therapy, up to 3.5 hours a week</option>
      <option value="4">4 — Needs help with therapy, over 3.5 and up to 7 hours a week</option>
      <option value="6">6 — Needs help with therapy, over 7 and up to 14 hours a week</option>
      <option value="8">8 — Needs help with therapy, over 14 hours a week</option>
    </Select>
  </Field>

  <Field label="4. Washing and bathing" inputId="dailyLiving-washingBathing">
    <Select
      id="dailyLiving-washingBathing"
      label="4. Washing and bathing"
      bind:value={s.washingBathing}
    >
      <option value="">— Select —</option>
      <option value="0">0 — Can wash and bathe unaided</option>
      <option value="2">
        2 — Needs an aid or appliance, supervision or prompting, or help below the waist or with
        hair
      </option>
      <option value="3">3 — Needs help to get in or out of a bath or shower</option>
      <option value="4">4 — Needs help to wash between the shoulders and waist</option>
      <option value="8">8 — Cannot wash and bathe at all</option>
    </Select>
  </Field>

  <Field label="5. Managing toilet needs or incontinence" inputId="dailyLiving-managingToilet">
    <Select
      id="dailyLiving-managingToilet"
      label="5. Managing toilet needs or incontinence"
      bind:value={s.managingToilet}
    >
      <option value="">— Select —</option>
      <option value="0">0 — Manages toilet needs or incontinence unaided</option>
      <option value="2">2 — Needs an aid or appliance, supervision or prompting</option>
      <option value="4">4 — Needs assistance with toilet needs</option>
      <option value="6">6 — Needs assistance with incontinence of bladder or bowel</option>
      <option value="8">8 — Needs assistance with incontinence of both bladder and bowel</option>
    </Select>
  </Field>

  <Field label="6. Dressing and undressing" inputId="dailyLiving-dressingUndressing">
    <Select
      id="dailyLiving-dressingUndressing"
      label="6. Dressing and undressing"
      bind:value={s.dressingUndressing}
    >
      <option value="">— Select —</option>
      <option value="0">0 — Can dress and undress unaided</option>
      <option value="2">
        2 — Needs an aid or appliance, prompting, help choosing clothes, or help with the lower body
      </option>
      <option value="4">4 — Needs help to dress or undress the upper body</option>
      <option value="8">8 — Cannot dress or undress at all</option>
    </Select>
  </Field>

  <Field label="7. Communicating verbally" inputId="dailyLiving-communicatingVerbally">
    <Select
      id="dailyLiving-communicatingVerbally"
      label="7. Communicating verbally"
      bind:value={s.communicatingVerbally}
    >
      <option value="">— Select —</option>
      <option value="0">0 — Can express and understand verbal information unaided</option>
      <option value="2">2 — Needs an aid or appliance to speak or hear</option>
      <option value="4">4 — Needs communication support for complex information</option>
      <option value="8">8 — Needs communication support for basic information</option>
      <option value="12">12 — Cannot express or understand verbal information at all</option>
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
      <option value="0">
        0 — Can read and understand unaided, or with glasses or contact lenses
      </option>
      <option value="2">
        2 — Needs another aid or appliance, or prompting for complex information
      </option>
      <option value="4">4 — Needs prompting for basic written information</option>
      <option value="8">8 — Cannot read or understand signs, symbols or words</option>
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
      <option value="0">0 — Can engage with other people unaided</option>
      <option value="2">2 — Needs prompting</option>
      <option value="4">4 — Needs social support</option>
      <option value="8">8 — Cannot engage: overwhelming distress or risk of harm</option>
    </Select>
  </Field>

  <Field label="10. Making budgeting decisions" inputId="dailyLiving-budgetingDecisions">
    <Select
      id="dailyLiving-budgetingDecisions"
      label="10. Making budgeting decisions"
      bind:value={s.budgetingDecisions}
    >
      <option value="">— Select —</option>
      <option value="0">0 — Can manage complex budgeting decisions unaided</option>
      <option value="2">2 — Needs help with complex budgeting decisions</option>
      <option value="4">4 — Needs help with simple budgeting decisions</option>
      <option value="6">6 — Cannot make any budgeting decisions</option>
    </Select>
  </Field>
</Fieldset>
