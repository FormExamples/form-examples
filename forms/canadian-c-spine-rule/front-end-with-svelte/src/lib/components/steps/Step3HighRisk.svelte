<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.highRisk;
</script>

<Fieldset legend="Step 3 of 6 — Step 1 — High-risk factors">
  <p class="hint">Any YES mandates cervical spine imaging without testing neck rotation.</p>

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

  <Field
    label="Dangerous mechanism (fall &gt;=1 m / 5 stairs, axial load, high-speed MVC &gt;100 km/h, rollover/ejection, motorized recreational vehicle, bicycle collision)?"
  >
    <RadioGroup
      label="Dangerous mechanism (fall &gt;=1 m / 5 stairs, axial load, high-speed MVC &gt;100 km/h, rollover/ejection, motorized recreational vehicle, bicycle collision)?"
    >
      <label>
        <input
          type="radio"
          class="radio-input"
          name="highRisk-dangerousMechanism"
          value="no"
          bind:group={s.dangerousMechanism}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="highRisk-dangerousMechanism"
          value="yes"
          bind:group={s.dangerousMechanism}
        />
        Yes
      </label>
    </RadioGroup>
  </Field>

  <Field label="Paraesthesias in extremities?">
    <RadioGroup label="Paraesthesias in extremities?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="highRisk-paraesthesiasInExtremities"
          value="no"
          bind:group={s.paraesthesiasInExtremities}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="highRisk-paraesthesiasInExtremities"
          value="yes"
          bind:group={s.paraesthesiasInExtremities}
        />
        Yes
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
