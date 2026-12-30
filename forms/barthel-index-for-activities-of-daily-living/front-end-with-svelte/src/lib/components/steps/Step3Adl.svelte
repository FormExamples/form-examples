<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Select from '@lilydesignsystem/svelte-headless/Select';

  const s = assessment.data.adl;
</script>

<Fieldset legend="Step 3 of 4 — Barthel 10 ADL domains (0–100)">
  <p class="hint">
    Score what the patient actually does (not what they could do) over the past 24–48 hours.
  </p>

  <Field label="Feeding" inputId="adl-feeding">
    <Select id="adl-feeding" label="Feeding" bind:value={s.feeding}>
      <option value="">— Select —</option>
      <option value="0">0 — Unable</option>
      <option value="5">5 — Needs help cutting/spreading</option>
      <option value="10">10 — Independent</option>
    </Select>
  </Field>

  <Field label="Bathing" inputId="adl-bathing">
    <Select id="adl-bathing" label="Bathing" bind:value={s.bathing}>
      <option value="">— Select —</option>
      <option value="0">0 — Dependent</option>
      <option value="5">5 — Independent</option>
    </Select>
  </Field>

  <Field label="Grooming" inputId="adl-grooming">
    <Select id="adl-grooming" label="Grooming" bind:value={s.grooming}>
      <option value="">— Select —</option>
      <option value="0">0 — Needs help</option>
      <option value="5">5 — Independent face/hair/teeth/shaving</option>
    </Select>
  </Field>

  <Field label="Dressing" inputId="adl-dressing">
    <Select id="adl-dressing" label="Dressing" bind:value={s.dressing}>
      <option value="">— Select —</option>
      <option value="0">0 — Dependent</option>
      <option value="5">5 — Needs help (does half unaided)</option>
      <option value="10">10 — Independent</option>
    </Select>
  </Field>

  <Field label="Bowel control" inputId="adl-bowels">
    <Select id="adl-bowels" label="Bowel control" bind:value={s.bowels}>
      <option value="">— Select —</option>
      <option value="0">0 — Incontinent</option>
      <option value="5">5 — Occasional accident</option>
      <option value="10">10 — Continent</option>
    </Select>
  </Field>

  <Field label="Bladder control" inputId="adl-bladder">
    <Select id="adl-bladder" label="Bladder control" bind:value={s.bladder}>
      <option value="">— Select —</option>
      <option value="0">0 — Incontinent / catheterized unable to manage</option>
      <option value="5">5 — Occasional accident</option>
      <option value="10">10 — Continent</option>
    </Select>
  </Field>

  <Field label="Toilet use" inputId="adl-toiletUse">
    <Select id="adl-toiletUse" label="Toilet use" bind:value={s.toiletUse}>
      <option value="">— Select —</option>
      <option value="0">0 — Dependent</option>
      <option value="5">5 — Needs some help</option>
      <option value="10">10 — Independent</option>
    </Select>
  </Field>

  <Field label="Transfers (bed to chair and back)" inputId="adl-transfers">
    <Select id="adl-transfers" label="Transfers (bed to chair and back)" bind:value={s.transfers}>
      <option value="">— Select —</option>
      <option value="0">0 — Unable / no sitting balance</option>
      <option value="5">5 — Major help (1–2 people)</option>
      <option value="10">10 — Minor help (verbal or physical)</option>
      <option value="15">15 — Independent</option>
    </Select>
  </Field>

  <Field label="Mobility on level surfaces" inputId="adl-mobility">
    <Select id="adl-mobility" label="Mobility on level surfaces" bind:value={s.mobility}>
      <option value="">— Select —</option>
      <option value="0">0 — Immobile or &lt;50 yards</option>
      <option value="5">5 — Wheelchair independent &gt;50 yards</option>
      <option value="10">10 — Walks with help of 1 person &gt;50 yards</option>
      <option value="15">15 — Independent &gt;50 yards (may use aid)</option>
    </Select>
  </Field>

  <Field label="Stairs" inputId="adl-stairs">
    <Select id="adl-stairs" label="Stairs" bind:value={s.stairs}>
      <option value="">— Select —</option>
      <option value="0">0 — Unable</option>
      <option value="5">5 — Needs help (verbal/physical/carrying aid)</option>
      <option value="10">10 — Independent up and down</option>
    </Select>
  </Field>
</Fieldset>
