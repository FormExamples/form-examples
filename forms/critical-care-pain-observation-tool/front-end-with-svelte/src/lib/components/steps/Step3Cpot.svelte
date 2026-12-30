<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.cpot;
</script>

<Fieldset legend="Step 3 of 4 — CPOT behavioural indicators (0–2 each)">
  <p class="hint">Score each indicator at rest and/or during painful procedures.</p>

  <Field label="1. Facial expression">
    <RadioGroup label="1. Facial expression">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="cpot-facialExpression"
          value="0"
          bind:group={s.facialExpression}
        />
        0 — Relaxed, neutral
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="cpot-facialExpression"
          value="1"
          bind:group={s.facialExpression}
        />
        1 — Tense (frowning, brow lowering, orbit tightening)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="cpot-facialExpression"
          value="2"
          bind:group={s.facialExpression}
        />
        2 — Grimacing (tightly closed eyes, biting endotracheal tube)
      </label>
    </RadioGroup>
  </Field>

  <Field label="2. Body movements">
    <RadioGroup label="2. Body movements">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="cpot-bodyMovements"
          value="0"
          bind:group={s.bodyMovements}
        />
        0 — Absence of movements or normal position
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="cpot-bodyMovements"
          value="1"
          bind:group={s.bodyMovements}
        />
        1 — Protection (slow cautious movements, touching pain site)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="cpot-bodyMovements"
          value="2"
          bind:group={s.bodyMovements}
        />
        2 — Restlessness / agitation (pulling tubes, thrashing)
      </label>
    </RadioGroup>
  </Field>

  <Field label="3. Muscle tension (passive flexion/extension of upper extremities)">
    <RadioGroup label="3. Muscle tension (passive flexion/extension of upper extremities)">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="cpot-muscleTension"
          value="0"
          bind:group={s.muscleTension}
        />
        0 — Relaxed (no resistance)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="cpot-muscleTension"
          value="1"
          bind:group={s.muscleTension}
        />
        1 — Tense, rigid (resistance to passive movement)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="cpot-muscleTension"
          value="2"
          bind:group={s.muscleTension}
        />
        2 — Very tense or rigid (strong resistance / inability to complete)
      </label>
    </RadioGroup>
  </Field>

  <Field label="4. Compliance with ventilator (intubated) OR vocalization (extubated)">
    <RadioGroup label="4. Compliance with ventilator (intubated) OR vocalization (extubated)">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="cpot-ventilatorOrVocalization"
          value="0"
          bind:group={s.ventilatorOrVocalization}
        />
        0 — Tolerating ventilator / normal tone or no sound
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="cpot-ventilatorOrVocalization"
          value="1"
          bind:group={s.ventilatorOrVocalization}
        />
        1 — Coughing but tolerating / sighing, moaning
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="cpot-ventilatorOrVocalization"
          value="2"
          bind:group={s.ventilatorOrVocalization}
        />
        2 — Fighting ventilator / crying out, sobbing
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
