<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.rec;
</script>

<Fieldset legend="Step 3 of 4 — Modified Aldrete 5 domains (0–10)">
  <p class="hint">Score each physiological recovery domain from 0 to 2.</p>

  <Field label="Activity">
    <RadioGroup label="Activity">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="rec-activity"
          value="0"
          bind:group={s.activity}
        />
        0 — Unable to move extremities voluntarily or on command
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="rec-activity"
          value="1"
          bind:group={s.activity}
        />
        1 — Able to move 2 extremities
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="rec-activity"
          value="2"
          bind:group={s.activity}
        />
        2 — Able to move all 4 extremities
      </label>
    </RadioGroup>
  </Field>

  <Field label="Respiration">
    <RadioGroup label="Respiration">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="rec-respiration"
          value="0"
          bind:group={s.respiration}
        />
        0 — Apnoeic
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="rec-respiration"
          value="1"
          bind:group={s.respiration}
        />
        1 — Dyspnoea, shallow or limited breathing
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="rec-respiration"
          value="2"
          bind:group={s.respiration}
        />
        2 — Able to breathe deeply and cough freely
      </label>
    </RadioGroup>
  </Field>

  <Field label="Circulation (Blood Pressure)">
    <RadioGroup label="Circulation (Blood Pressure)">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="rec-circulation"
          value="0"
          bind:group={s.circulation}
        />
        0 — BP +/- 50% or more of pre-anaesthetic level
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="rec-circulation"
          value="1"
          bind:group={s.circulation}
        />
        1 — BP +/- 20–49% of pre-anaesthetic level
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="rec-circulation"
          value="2"
          bind:group={s.circulation}
        />
        2 — BP within +/- 20% of pre-anaesthetic level
      </label>
    </RadioGroup>
  </Field>

  <Field label="Consciousness">
    <RadioGroup label="Consciousness">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="rec-consciousness"
          value="0"
          bind:group={s.consciousness}
        />
        0 — Not responding
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="rec-consciousness"
          value="1"
          bind:group={s.consciousness}
        />
        1 — Arousable on calling
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="rec-consciousness"
          value="2"
          bind:group={s.consciousness}
        />
        2 — Fully awake
      </label>
    </RadioGroup>
  </Field>

  <Field label="Oxygen Saturation (SpO₂)">
    <RadioGroup label="Oxygen Saturation (SpO₂)">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="rec-oxygenSaturation"
          value="0"
          bind:group={s.oxygenSaturation}
        />
        0 — SpO₂ &lt; 90% even with supplemental oxygen
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="rec-oxygenSaturation"
          value="1"
          bind:group={s.oxygenSaturation}
        />
        1 — Needs supplemental O₂ to maintain SpO₂ &gt; 90%
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="rec-oxygenSaturation"
          value="2"
          bind:group={s.oxygenSaturation}
        />
        2 — Able to maintain SpO₂ &gt; 92% on room air
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
