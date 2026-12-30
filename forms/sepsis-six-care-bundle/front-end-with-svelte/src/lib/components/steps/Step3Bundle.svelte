<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.bundle;
</script>

<Fieldset legend="Step 3 of 4 — Sepsis Six 1-hour elements (Give 3 / Take 3)">
  <p class="hint">
    Confirm delivery of every element within 1 hour of red-flag sepsis recognition.
  </p>

  <Field label="1. Give oxygen to maintain target SpO2 (94–98% / 88–92%)">
    <RadioGroup label="1. Give oxygen to maintain target SpO2 (94–98% / 88–92%)">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="bundle-oxygenGiven"
          value="completed"
          bind:group={s.oxygenGiven}
        />
        Completed within 1h
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="bundle-oxygenGiven"
          value="not-applicable"
          bind:group={s.oxygenGiven}
        />
        Not needed (maintaining target on room air)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="bundle-oxygenGiven"
          value="pending-or-missed"
          bind:group={s.oxygenGiven}
        />
        Pending / missed
      </label>
    </RadioGroup>
  </Field>

  <Field label="2. Take blood cultures (and source cultures)">
    <RadioGroup label="2. Take blood cultures (and source cultures)">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="bundle-bloodCulturesTaken"
          value="completed"
          bind:group={s.bloodCulturesTaken}
        />
        Completed within 1h
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="bundle-bloodCulturesTaken"
          value="pending-or-missed"
          bind:group={s.bloodCulturesTaken}
        />
        Pending / missed
      </label>
    </RadioGroup>
  </Field>

  <Field label="3. Give broad-spectrum IV antibiotics">
    <RadioGroup label="3. Give broad-spectrum IV antibiotics">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="bundle-ivAntibioticsGiven"
          value="completed"
          bind:group={s.ivAntibioticsGiven}
        />
        Completed within 1h
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="bundle-ivAntibioticsGiven"
          value="pending-or-missed"
          bind:group={s.ivAntibioticsGiven}
        />
        Pending / missed
      </label>
    </RadioGroup>
  </Field>

  <Field label="4. Give IV fluid resuscitation bolus (if hypotensive / lactate &gt;=2)">
    <RadioGroup label="4. Give IV fluid resuscitation bolus (if hypotensive / lactate &gt;=2)">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="bundle-ivFluidsStarted"
          value="completed"
          bind:group={s.ivFluidsStarted}
        />
        Completed within 1h
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="bundle-ivFluidsStarted"
          value="not-applicable"
          bind:group={s.ivFluidsStarted}
        />
        Not clinically indicated
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="bundle-ivFluidsStarted"
          value="pending-or-missed"
          bind:group={s.ivFluidsStarted}
        />
        Pending / missed
      </label>
    </RadioGroup>
  </Field>

  <Field label="5. Take serum lactate (and serial repeat if &gt;=2 mmol/L)">
    <RadioGroup label="5. Take serum lactate (and serial repeat if &gt;=2 mmol/L)">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="bundle-lactateMeasured"
          value="completed"
          bind:group={s.lactateMeasured}
        />
        Completed within 1h
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="bundle-lactateMeasured"
          value="pending-or-missed"
          bind:group={s.lactateMeasured}
        />
        Pending / missed
      </label>
    </RadioGroup>
  </Field>

  <Field label="6. Measure hourly urine output (consider catheter)">
    <RadioGroup label="6. Measure hourly urine output (consider catheter)">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="bundle-urineOutputMonitored"
          value="completed"
          bind:group={s.urineOutputMonitored}
        />
        Completed within 1h
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="bundle-urineOutputMonitored"
          value="pending-or-missed"
          bind:group={s.urineOutputMonitored}
        />
        Pending / missed
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
