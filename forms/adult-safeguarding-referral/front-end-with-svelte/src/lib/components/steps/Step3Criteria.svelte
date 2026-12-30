<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.s42;
</script>

<Fieldset legend="Step 3 of 6 — Care Act 2014 s.42 criteria">
  <p class="hint">
    All three statutory criteria trigger a Local Authority section 42 safeguarding enquiry.
  </p>

  <Field label="1. Does the adult have needs for care and support (whether or not met)?">
    <RadioGroup label="1. Does the adult have needs for care and support (whether or not met)?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="s42-hasCareNeeds"
          value="yes"
          bind:group={s.hasCareNeeds}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="s42-hasCareNeeds"
          value="no"
          bind:group={s.hasCareNeeds}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="2. Is the adult experiencing, or at risk of, abuse or neglect?">
    <RadioGroup label="2. Is the adult experiencing, or at risk of, abuse or neglect?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="s42-experiencingAbuseOrNeglect"
          value="yes"
          bind:group={s.experiencingAbuseOrNeglect}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="s42-experiencingAbuseOrNeglect"
          value="no"
          bind:group={s.experiencingAbuseOrNeglect}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="3. As a result of those needs, is the adult unable to protect themselves?">
    <RadioGroup label="3. As a result of those needs, is the adult unable to protect themselves?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="s42-unableToProtectSelf"
          value="yes"
          bind:group={s.unableToProtectSelf}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="s42-unableToProtectSelf"
          value="no"
          bind:group={s.unableToProtectSelf}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="Primary category of abuse or neglect" inputId="s42-abuseType">
    <Select
      id="s42-abuseType"
      label="Primary category of abuse or neglect"
      bind:value={s.abuseType}
    >
      <option value="">— Select —</option>
      <option value="physical">Physical abuse</option>
      <option value="domestic">Domestic abuse</option>
      <option value="sexual">Sexual abuse</option>
      <option value="psychological">Psychological / emotional abuse</option>
      <option value="financial">Financial or material abuse</option>
      <option value="modern-slavery">Modern slavery</option>
      <option value="discriminatory">Discriminatory abuse</option>
      <option value="organisational">Organizational abuse</option>
      <option value="neglect">Neglect and acts of omission</option>
      <option value="self-neglect">Self-neglect</option>
    </Select>
  </Field>
</Fieldset>
