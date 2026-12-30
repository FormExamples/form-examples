<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.fp;
</script>

<Fieldset legend="Step 3 of 4 — FeverPAIN 5 criteria (0–5)">
  <p class="hint">Record each FeverPAIN feature (1 point each).</p>

  <Field label="F — Fever during previous 24 hours">
    <RadioGroup label="F — Fever during previous 24 hours">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="fp-feverPast24h"
          value="no"
          bind:group={s.feverPast24h}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="fp-feverPast24h"
          value="yes"
          bind:group={s.feverPast24h}
        />
        Yes (+1)
      </label>
    </RadioGroup>
  </Field>

  <Field label="P — Purulence (pus on tonsils)">
    <RadioGroup label="P — Purulence (pus on tonsils)">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="fp-purulence"
          value="no"
          bind:group={s.purulence}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="fp-purulence"
          value="yes"
          bind:group={s.purulence}
        />
        Yes (+1)
      </label>
    </RadioGroup>
  </Field>

  <Field label="A — Attend rapidly (within 3 days of symptom onset)">
    <RadioGroup label="A — Attend rapidly (within 3 days of symptom onset)">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="fp-attendRapidly"
          value="no"
          bind:group={s.attendRapidly}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="fp-attendRapidly"
          value="yes"
          bind:group={s.attendRapidly}
        />
        Yes (+1)
      </label>
    </RadioGroup>
  </Field>

  <Field label="I — Severely Inflamed tonsils">
    <RadioGroup label="I — Severely Inflamed tonsils">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="fp-inflamedTonsils"
          value="no"
          bind:group={s.inflamedTonsils}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="fp-inflamedTonsils"
          value="yes"
          bind:group={s.inflamedTonsils}
        />
        Yes (+1)
      </label>
    </RadioGroup>
  </Field>

  <Field label="N — No cough or coryza (absence of viral URTI symptoms)">
    <RadioGroup label="N — No cough or coryza (absence of viral URTI symptoms)">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="fp-noCoughOrCoryza"
          value="no"
          bind:group={s.noCoughOrCoryza}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="fp-noCoughOrCoryza"
          value="yes"
          bind:group={s.noCoughOrCoryza}
        />
        Yes (+1)
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
