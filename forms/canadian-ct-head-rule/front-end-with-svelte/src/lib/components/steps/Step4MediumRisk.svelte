<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.mediumRisk;
</script>

<Fieldset legend="Step 4 of 5 — Medium-risk criteria (brain injury on CT)">
  <p class="hint">
    Any YES indicates medium risk for clinically important intracranial injury on CT.
  </p>

  <Field label="Retrograde amnesia &gt;= 30 minutes before impact?">
    <RadioGroup label="Retrograde amnesia &gt;= 30 minutes before impact?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="mediumRisk-retrogradeAmnesia30Min"
          value="no"
          bind:group={s.retrogradeAmnesia30Min}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="mediumRisk-retrogradeAmnesia30Min"
          value="yes"
          bind:group={s.retrogradeAmnesia30Min}
        />
        Yes
      </label>
    </RadioGroup>
  </Field>

  <Field
    label="Dangerous mechanism (pedestrian struck, occupant ejected, fall &gt;3 ft / 5 stairs)?"
  >
    <RadioGroup
      label="Dangerous mechanism (pedestrian struck, occupant ejected, fall &gt;3 ft / 5 stairs)?"
    >
      <label>
        <input
          type="radio"
          class="radio-input"
          name="mediumRisk-dangerousMechanism"
          value="no"
          bind:group={s.dangerousMechanism}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="mediumRisk-dangerousMechanism"
          value="yes"
          bind:group={s.dangerousMechanism}
        />
        Yes
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
