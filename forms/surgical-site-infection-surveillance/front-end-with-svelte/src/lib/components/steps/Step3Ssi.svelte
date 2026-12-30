<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.ssi;
</script>

<Fieldset legend="Step 3 of 4 — CDC NHSN / UKHSA SSI criteria">
  <p class="hint">
    Assess within 30 days of procedure (or 90 days when a prosthetic implant is present).
  </p>

  <Field label="Purulent drainage from incision or deep drain?">
    <RadioGroup label="Purulent drainage from incision or deep drain?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="ssi-purulentDrainage"
          value="no"
          bind:group={s.purulentDrainage}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="ssi-purulentDrainage"
          value="yes"
          bind:group={s.purulentDrainage}
        />
        Yes
      </label>
    </RadioGroup>
  </Field>

  <Field label="Positive organism from aseptic culture?">
    <RadioGroup label="Positive organism from aseptic culture?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="ssi-positiveMicrobiology"
          value="no"
          bind:group={s.positiveMicrobiology}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="ssi-positiveMicrobiology"
          value="yes"
          bind:group={s.positiveMicrobiology}
        />
        Yes
      </label>
    </RadioGroup>
  </Field>

  <Field label="Anatomical depth of clinical/imaging findings" inputId="ssi-deepOrOrganInvolvement">
    <Select
      id="ssi-deepOrOrganInvolvement"
      label="Anatomical depth of clinical/imaging findings"
      bind:value={s.deepOrOrganInvolvement}
    >
      <option value="">— Select —</option>
      <option value="none">None — clean healing wound</option>
      <option value="superficial-only">Superficial skin/subcutaneous erythema/warmth</option>
      <option value="deep-incisional">Deep incisional (fascia/muscle dehiscence or abscess)</option>
      <option value="organ-space">Organ / space infection or deep abscess</option>
    </Select>
  </Field>

  <Field label="Prosthetic implant present (90-day surveillance)?">
    <RadioGroup label="Prosthetic implant present (90-day surveillance)?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="ssi-prostheticImplantPresent"
          value="no"
          bind:group={s.prostheticImplantPresent}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="ssi-prostheticImplantPresent"
          value="yes"
          bind:group={s.prostheticImplantPresent}
        />
        Yes
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
