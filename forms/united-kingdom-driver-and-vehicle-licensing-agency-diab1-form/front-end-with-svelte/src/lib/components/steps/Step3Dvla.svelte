<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.dvla;
</script>

<Fieldset legend="Step 3 of 4 — DVLA DIAB1 medical criteria">
  <p class="hint">
    Record licence group, glucose-lowering therapy, hypoglycaemia history, and complications.
  </p>

  <Field label="Driving licence entitlement">
    <RadioGroup label="Driving licence entitlement">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="dvla-licenceGroup"
          value="group-1"
          bind:group={s.licenceGroup}
        />
        Group 1 (car / motorcycle)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="dvla-licenceGroup"
          value="group-2"
          bind:group={s.licenceGroup}
        />
        Group 2 (lorry / bus)
      </label>
    </RadioGroup>
  </Field>

  <Field label="Diabetes treatment">
    <RadioGroup label="Diabetes treatment">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="dvla-insulinOrSulphonylurea"
          value="diet-or-non-hypo"
          bind:group={s.insulinOrSulphonylurea}
        />
        Diet / non-hypoglycaemic agents (e.g. metformin/SGLT2i)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="dvla-insulinOrSulphonylurea"
          value="sulphonylurea"
          bind:group={s.insulinOrSulphonylurea}
        />
        Sulphonylurea or glinide
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="dvla-insulinOrSulphonylurea"
          value="insulin"
          bind:group={s.insulinOrSulphonylurea}
        />
        Insulin
      </label>
    </RadioGroup>
  </Field>

  <Field
    label="Episodes of severe hypoglycaemia (requiring assistance of another person) in past 12 months"
  >
    <RadioGroup
      label="Episodes of severe hypoglycaemia (requiring assistance of another person) in past 12 months"
    >
      <label>
        <input
          type="radio"
          class="radio-input"
          name="dvla-severeHypoPast12Months"
          value="none"
          bind:group={s.severeHypoPast12Months}
        />
        None
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="dvla-severeHypoPast12Months"
          value="one-episode"
          bind:group={s.severeHypoPast12Months}
        />
        1 episode
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="dvla-severeHypoPast12Months"
          value="two-or-more-awake"
          bind:group={s.severeHypoPast12Months}
        />
        2 or more episodes while awake
      </label>
    </RadioGroup>
  </Field>

  <Field label="Impaired awareness of hypoglycaemia?">
    <RadioGroup label="Impaired awareness of hypoglycaemia?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="dvla-impairedHypoAwareness"
          value="no"
          bind:group={s.impairedHypoAwareness}
        />
        No — full awareness
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="dvla-impairedHypoAwareness"
          value="yes"
          bind:group={s.impairedHypoAwareness}
        />
        Yes — impaired or absent awareness
      </label>
    </RadioGroup>
  </Field>

  <p class="hint">
    Required for insulin, and for Group 2 drivers on a sulphonylurea or glinide. Advisory for Group
    1 on a sulphonylurea or glinide; not required for diet or metformin.
  </p>

  <Field
    label="Adheres to blood-glucose testing &lt;=2h before driving and every 2h while driving?"
  >
    <RadioGroup
      label="Adheres to blood-glucose testing &lt;=2h before driving and every 2h while driving?"
    >
      <label>
        <input
          type="radio"
          class="radio-input"
          name="dvla-glucoseMonitoringCompliant"
          value="yes"
          bind:group={s.glucoseMonitoringCompliant}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="dvla-glucoseMonitoringCompliant"
          value="no"
          bind:group={s.glucoseMonitoringCompliant}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="Diabetic retinopathy/visual-field defect or neuropathy impairing pedal control?">
    <RadioGroup
      label="Diabetic retinopathy/visual-field defect or neuropathy impairing pedal control?"
    >
      <label>
        <input
          type="radio"
          class="radio-input"
          name="dvla-visualOrNeuropathyComplication"
          value="no"
          bind:group={s.visualOrNeuropathyComplication}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="dvla-visualOrNeuropathyComplication"
          value="yes"
          bind:group={s.visualOrNeuropathyComplication}
        />
        Yes
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
