<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.sedation;
</script>

<Fieldset legend="Step 3 of 4 — RASS observation">
  <p class="hint">
    Observe patient for 30 seconds; if not alert, call name loudly; if no response, apply physical
    stimulation.
  </p>

  <Field label="Observed RASS level" inputId="sedation-rassLevel">
    <Select id="sedation-rassLevel" label="Observed RASS level" bind:value={s.rassLevel}>
      <option value="">— Select —</option>
      <option value="4">+4 — Combative (overtly combative, immediate danger)</option>
      <option value="3">+3 — Very agitated (pulls tubes/catheters, aggressive)</option>
      <option value="2">+2 — Agitated (frequent non-purposeful movement, fights ventilator)</option>
      <option value="1">+1 — Restless (anxious, non-aggressive movements)</option>
      <option value="0">0 — Alert and calm</option>
      <option value="-1">-1 — Drowsy (sustained awakening to voice &gt;=10 s)</option>
      <option value="-2">-2 — Light sedation (brief eye contact to voice &lt;10 s)</option>
      <option value="-3">
        -3 — Moderate sedation (movement/eye opening to voice, no eye contact)
      </option>
      <option value="-4">-4 — Deep sedation (response only to physical stimulation)</option>
      <option value="-5">-5 — Unarousable (no response to voice or physical stimulation)</option>
    </Select>
  </Field>

  <Field label="Alignment with ordered RASS target">
    <RadioGroup label="Alignment with ordered RASS target">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="sedation-targetStatus"
          value="at-target"
          bind:group={s.targetStatus}
        />
        Within ordered target range
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="sedation-targetStatus"
          value="off-target"
          bind:group={s.targetStatus}
        />
        Outside ordered target range
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
