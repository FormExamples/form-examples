<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Select from '@lilydesignsystem/svelte-headless/Select';

  const s = assessment.data.cows;
</script>

<Fieldset legend="Step 3 of 4 — COWS 11-item assessment">
  <p class="hint">Rate each of the 11 observed opioid withdrawal signs.</p>

  <Field label="Resting pulse rate" inputId="cows-restingPulse">
    <Select id="cows-restingPulse" label="Resting pulse rate" bind:value={s.restingPulse}>
      <option value="">— Select —</option>
      <option value="0">0 — &lt;=80 bpm</option>
      <option value="1">1 — 81–100 bpm</option>
      <option value="2">2 — 101–120 bpm</option>
      <option value="4">4 — &gt;120 bpm</option>
    </Select>
  </Field>

  <Field label="Sweating (past 30 min)" inputId="cows-sweating">
    <Select id="cows-sweating" label="Sweating (past 30 min)" bind:value={s.sweating}>
      <option value="">— Select —</option>
      <option value="0">0 — None</option>
      <option value="1">1 — Chills/flushing</option>
      <option value="2">2 — Flushed/moist</option>
      <option value="3">3 — Beads on brow</option>
      <option value="4">4 — Streaming sweat</option>
    </Select>
  </Field>

  <Field label="Restlessness" inputId="cows-restlessness">
    <Select id="cows-restlessness" label="Restlessness" bind:value={s.restlessness}>
      <option value="">— Select —</option>
      <option value="0">0 — Able to sit still</option>
      <option value="1">1 — Difficulty sitting still</option>
      <option value="3">3 — Frequent shifting</option>
      <option value="5">5 — Unable to sit still</option>
    </Select>
  </Field>

  <Field label="Pupil size" inputId="cows-pupilSize">
    <Select id="cows-pupilSize" label="Pupil size" bind:value={s.pupilSize}>
      <option value="">— Select —</option>
      <option value="0">0 — Pinned or normal</option>
      <option value="1">1 — Possibly larger</option>
      <option value="2">2 — Moderately dilated</option>
      <option value="5">5 — Maximal dilation</option>
    </Select>
  </Field>

  <Field label="Bone or joint aches" inputId="cows-boneJointAches">
    <Select id="cows-boneJointAches" label="Bone or joint aches" bind:value={s.boneJointAches}>
      <option value="">— Select —</option>
      <option value="0">0 — Not present</option>
      <option value="1">1 — Mild diffuse</option>
      <option value="2">2 — Severe diffuse</option>
      <option value="4">4 — Rubbing joints/unable to sit</option>
    </Select>
  </Field>

  <Field label="Runny nose or tearing" inputId="cows-runnyNoseTearing">
    <Select
      id="cows-runnyNoseTearing"
      label="Runny nose or tearing"
      bind:value={s.runnyNoseTearing}
    >
      <option value="">— Select —</option>
      <option value="0">0 — Not present</option>
      <option value="1">1 — Nasal stuffiness/moist eyes</option>
      <option value="2">2 — Running nose/tearing</option>
      <option value="4">4 — Constantly running</option>
    </Select>
  </Field>

  <Field label="GI upset (past 30 min)" inputId="cows-giUpset">
    <Select id="cows-giUpset" label="GI upset (past 30 min)" bind:value={s.giUpset}>
      <option value="">— Select —</option>
      <option value="0">0 — None</option>
      <option value="1">1 — Stomach cramps</option>
      <option value="2">2 — Nausea/loose stool</option>
      <option value="3">3 — Vomiting or diarrhoea</option>
      <option value="5">5 — Multiple vomiting/diarrhoea</option>
    </Select>
  </Field>

  <Field label="Tremor (outstretched hands)" inputId="cows-tremor">
    <Select id="cows-tremor" label="Tremor (outstretched hands)" bind:value={s.tremor}>
      <option value="">— Select —</option>
      <option value="0">0 — None</option>
      <option value="1">1 — Felt, not observed</option>
      <option value="2">2 — Slight tremor</option>
      <option value="4">4 — Gross tremor/twitching</option>
    </Select>
  </Field>

  <Field label="Yawning during observation" inputId="cows-yawning">
    <Select id="cows-yawning" label="Yawning during observation" bind:value={s.yawning}>
      <option value="">— Select —</option>
      <option value="0">0 — None</option>
      <option value="1">1 — Once or twice</option>
      <option value="2">2 — Three or more</option>
      <option value="4">4 — Several times/minute</option>
    </Select>
  </Field>

  <Field label="Anxiety or irritability" inputId="cows-anxietyIrritability">
    <Select
      id="cows-anxietyIrritability"
      label="Anxiety or irritability"
      bind:value={s.anxietyIrritability}
    >
      <option value="">— Select —</option>
      <option value="0">0 — None</option>
      <option value="1">1 — Increasing irritability</option>
      <option value="2">2 — Obviously irritable/anxious</option>
      <option value="4">4 — Participation difficult</option>
    </Select>
  </Field>

  <Field label="Gooseflesh skin (piloerection)" inputId="cows-goosefleshSkin">
    <Select
      id="cows-goosefleshSkin"
      label="Gooseflesh skin (piloerection)"
      bind:value={s.goosefleshSkin}
    >
      <option value="">— Select —</option>
      <option value="0">0 — Smooth skin</option>
      <option value="3">3 — Piloerection felt/hairs standing</option>
      <option value="5">5 — Prominent piloerection</option>
    </Select>
  </Field>
</Fieldset>
