<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.airway;
</script>

<Fieldset legend="Step 3 of 4 — LEMON airway criteria (0–10)">
  <p class="hint">Evaluate all five LEMON domains before induction/intubation.</p>

  <Field label="L — Look externally" inputId="airway-lookExternally">
    <Select id="airway-lookExternally" label="L — Look externally" bind:value={s.lookExternally}>
      <option value="">— Select —</option>
      <option value="none">Normal external anatomy (0)</option>
      <option value="one-feature">One adverse feature e.g. beard/micrognathia (+1)</option>
      <option value="multiple-or-trauma">2 features (+2)</option>
      <option value="three-features">3 features (+3)</option>
      <option value="four-features">4 features (+4)</option>
    </Select>
  </Field>

  <Field label="E — Evaluate 3-3-2 rule" inputId="airway-evaluate332">
    <Select id="airway-evaluate332" label="E — Evaluate 3-3-2 rule" bind:value={s.evaluate332}>
      <option value="">— Select —</option>
      <option value="all-normal">All 3-3-2 measurements normal (0)</option>
      <option value="one-abnormal">1 abnormal measurement (+1)</option>
      <option value="two-abnormal">2 abnormal measurements (+2)</option>
      <option value="all-three-abnormal">All 3 measurements abnormal (+3)</option>
    </Select>
  </Field>

  <Field label="M — Modified Mallampati class" inputId="airway-mallampatiClass">
    <Select
      id="airway-mallampatiClass"
      label="M — Modified Mallampati class"
      bind:value={s.mallampatiClass}
    >
      <option value="">— Select —</option>
      <option value="class-1">Class I — soft palate, uvula, fauces, pillars (0)</option>
      <option value="class-2">Class II — soft palate, major uvula, fauces (0)</option>
      <option value="class-3">Class III — soft palate &amp; base of uvula (+1)</option>
      <option value="class-4">Class IV — hard palate only (+1)</option>
    </Select>
  </Field>

  <Field label="O — Obstruction or Obesity" inputId="airway-obstructionObesity">
    <Select
      id="airway-obstructionObesity"
      label="O — Obstruction or Obesity"
      bind:value={s.obstructionObesity}
    >
      <option value="">— Select —</option>
      <option value="none">None (0)</option>
      <option value="obesity-only">Severe obesity BMI &gt;40 (not scored; never low risk)</option>
      <option value="airway-obstruction">
        Active airway obstruction / stridor / haematoma (+1, high risk)
      </option>
    </Select>
  </Field>

  <Field label="N — Neck mobility">
    <RadioGroup label="N — Neck mobility">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="airway-neckMobility"
          value="normal"
          bind:group={s.neckMobility}
        />
        Normal neck extension/flexion (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="airway-neckMobility"
          value="restricted"
          bind:group={s.neckMobility}
        />
        Restricted / cervical collar (+1)
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
