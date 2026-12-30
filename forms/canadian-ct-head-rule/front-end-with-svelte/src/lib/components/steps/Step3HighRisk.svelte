<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.highRisk;
</script>

<Fieldset legend="Step 3 of 5 — High-risk criteria (neurosurgical intervention)">
  <p class="hint">
    Any YES indicates high risk for neurosurgical intervention (urgent CT head within 1 hour).
  </p>

  <Field label="GCS score &lt; 15 at 2 hours after injury?">
    <RadioGroup label="GCS score &lt; 15 at 2 hours after injury?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="highRisk-gcsUnder15At2h"
          value="no"
          bind:group={s.gcsUnder15At2h}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="highRisk-gcsUnder15At2h"
          value="yes"
          bind:group={s.gcsUnder15At2h}
        />
        Yes
      </label>
    </RadioGroup>
  </Field>

  <Field label="Suspected open or depressed skull fracture?">
    <RadioGroup label="Suspected open or depressed skull fracture?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="highRisk-openOrDepressedSkullFracture"
          value="no"
          bind:group={s.openOrDepressedSkullFracture}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="highRisk-openOrDepressedSkullFracture"
          value="yes"
          bind:group={s.openOrDepressedSkullFracture}
        />
        Yes
      </label>
    </RadioGroup>
  </Field>

  <Field
    label="Any sign of basal skull fracture (haemotympanum, raccoon eyes, CSF otorrhoea/rhinorrhoea, Battle sign)?"
  >
    <RadioGroup
      label="Any sign of basal skull fracture (haemotympanum, raccoon eyes, CSF otorrhoea/rhinorrhoea, Battle sign)?"
    >
      <label>
        <input
          type="radio"
          class="radio-input"
          name="highRisk-basalSkullFractureSign"
          value="no"
          bind:group={s.basalSkullFractureSign}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="highRisk-basalSkullFractureSign"
          value="yes"
          bind:group={s.basalSkullFractureSign}
        />
        Yes
      </label>
    </RadioGroup>
  </Field>

  <Field label="Two or more episodes of vomiting?">
    <RadioGroup label="Two or more episodes of vomiting?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="highRisk-vomitingTwoOrMore"
          value="no"
          bind:group={s.vomitingTwoOrMore}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="highRisk-vomitingTwoOrMore"
          value="yes"
          bind:group={s.vomitingTwoOrMore}
        />
        Yes
      </label>
    </RadioGroup>
  </Field>

  <Field label="Age &gt;= 65 years?">
    <RadioGroup label="Age &gt;= 65 years?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="highRisk-age65OrOlder"
          value="no"
          bind:group={s.age65OrOlder}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="highRisk-age65OrOlder"
          value="yes"
          bind:group={s.age65OrOlder}
        />
        Yes
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
