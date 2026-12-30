<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.mfs;
</script>

<Fieldset legend="Step 3 of 4 — Morse Fall Scale 6 domains (0–125)">
  <p class="hint">
    Score all six inpatient fall-risk domains on admission and after status changes.
  </p>

  <Field label="1. History of falling (immediate or past 3 months)">
    <RadioGroup label="1. History of falling (immediate or past 3 months)">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="mfs-historyOfFalling"
          value="0"
          bind:group={s.historyOfFalling}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="mfs-historyOfFalling"
          value="25"
          bind:group={s.historyOfFalling}
        />
        Yes (+25)
      </label>
    </RadioGroup>
  </Field>

  <Field label="2. Secondary diagnosis (&gt;= 2 diagnoses)">
    <RadioGroup label="2. Secondary diagnosis (&gt;= 2 diagnoses)">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="mfs-secondaryDiagnosis"
          value="0"
          bind:group={s.secondaryDiagnosis}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="mfs-secondaryDiagnosis"
          value="15"
          bind:group={s.secondaryDiagnosis}
        />
        Yes (+15)
      </label>
    </RadioGroup>
  </Field>

  <Field label="3. Ambulatory aid">
    <RadioGroup label="3. Ambulatory aid">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="mfs-ambulatoryAid"
          value="0"
          bind:group={s.ambulatoryAid}
        />
        None / bed rest / nurse assist (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="mfs-ambulatoryAid"
          value="15"
          bind:group={s.ambulatoryAid}
        />
        Crutches / cane / walker (+15)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="mfs-ambulatoryAid"
          value="30"
          bind:group={s.ambulatoryAid}
        />
        Furniture support (+30)
      </label>
    </RadioGroup>
  </Field>

  <Field label="4. IV therapy / heparin lock">
    <RadioGroup label="4. IV therapy / heparin lock">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="mfs-ivOrHeparinLock"
          value="0"
          bind:group={s.ivOrHeparinLock}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="mfs-ivOrHeparinLock"
          value="20"
          bind:group={s.ivOrHeparinLock}
        />
        Yes (+20)
      </label>
    </RadioGroup>
  </Field>

  <Field label="5. Gait">
    <RadioGroup label="5. Gait">
      <label>
        <input type="radio" class="radio-input" name="mfs-gait" value="0" bind:group={s.gait} />
        Normal / bed rest / immobile (0)
      </label>
      <label>
        <input type="radio" class="radio-input" name="mfs-gait" value="10" bind:group={s.gait} />
        Weak (+10)
      </label>
      <label>
        <input type="radio" class="radio-input" name="mfs-gait" value="20" bind:group={s.gait} />
        Impaired (+20)
      </label>
    </RadioGroup>
  </Field>

  <Field label="6. Mental status">
    <RadioGroup label="6. Mental status">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="mfs-mentalStatus"
          value="0"
          bind:group={s.mentalStatus}
        />
        Oriented to own ability (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="mfs-mentalStatus"
          value="15"
          bind:group={s.mentalStatus}
        />
        Forgets / overestimates limitations (+15)
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
