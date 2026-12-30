<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.bestInterests;
</script>

<Fieldset legend="Step 6 of 7 — Safeguards &amp; best interests">
  <p class="hint">Record checks for valid LPA/ADRT, IMCA duty, and best-interests checklist.</p>

  <Field label="Best-interests checklist initiated (if lacking capacity)?">
    <RadioGroup label="Best-interests checklist initiated (if lacking capacity)?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="bestInterests-bestInterestsConsidered"
          value="yes"
          bind:group={s.bestInterestsConsidered}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="bestInterests-bestInterestsConsidered"
          value="no"
          bind:group={s.bestInterestsConsidered}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="Valid Health &amp; Welfare LPA or Advance Decision (ADRT) in place?">
    <RadioGroup label="Valid Health &amp; Welfare LPA or Advance Decision (ADRT) in place?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="bestInterests-validLpaOrAdrt"
          value="yes"
          bind:group={s.validLpaOrAdrt}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="bestInterests-validLpaOrAdrt"
          value="no"
          bind:group={s.validLpaOrAdrt}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="Does the person require an IMCA referral (unbefriended)?">
    <RadioGroup label="Does the person require an IMCA referral (unbefriended)?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="bestInterests-imcaRequired"
          value="yes"
          bind:group={s.imcaRequired}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="bestInterests-imcaRequired"
          value="no"
          bind:group={s.imcaRequired}
        />
        No
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
