<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.escalation;
</script>

<Fieldset legend="Step 4 of 5 — Urgency &amp; closed-loop confirmation">
  <p class="hint">Specify escalation urgency, closed-loop read-back, and pending critical tests.</p>

  <Field label="Escalation / handover urgency">
    <RadioGroup label="Escalation / handover urgency">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="escalation-urgencyLevel"
          value="routine-shift-handover"
          bind:group={s.urgencyLevel}
        />
        Routine shift handover
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="escalation-urgencyLevel"
          value="urgent-within-30m"
          bind:group={s.urgencyLevel}
        />
        Urgent review within 30 minutes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="escalation-urgencyLevel"
          value="immediate-emergency"
          bind:group={s.urgencyLevel}
        />
        Immediate emergency bedside attendance
      </label>
    </RadioGroup>
  </Field>

  <Field label="Closed-loop read-back confirmed by receiving clinician?">
    <RadioGroup label="Closed-loop read-back confirmed by receiving clinician?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="escalation-readBackConfirmed"
          value="yes"
          bind:group={s.readBackConfirmed}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="escalation-readBackConfirmed"
          value="no"
          bind:group={s.readBackConfirmed}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="Are critical laboratory or imaging results pending?">
    <RadioGroup label="Are critical laboratory or imaging results pending?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="escalation-criticalResultsPending"
          value="no"
          bind:group={s.criticalResultsPending}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="escalation-criticalResultsPending"
          value="yes"
          bind:group={s.criticalResultsPending}
        />
        Yes
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
