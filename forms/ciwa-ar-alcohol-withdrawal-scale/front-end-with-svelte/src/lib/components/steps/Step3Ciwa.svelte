<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Select from '@lilydesignsystem/svelte-headless/Select';

  const s = assessment.data.ciwa;
</script>

<Fieldset legend="Step 3 of 4 — CIWA-Ar 10-item assessment">
  <p class="hint">Rate each of the 10 withdrawal domains based on current observation.</p>

  <Field label="Nausea and vomiting (0–7)" inputId="ciwa-nauseaVomiting">
    <Select
      id="ciwa-nauseaVomiting"
      label="Nausea and vomiting (0–7)"
      bind:value={s.nauseaVomiting}
    >
      <option value="">— Select —</option>
      <option value="0">0 — None</option>
      <option value="1">1 — Very mild</option>
      <option value="2">2 — Mild</option>
      <option value="3">3 — Mild to moderate</option>
      <option value="4">4 — Moderate</option>
      <option value="5">5 — Moderately severe</option>
      <option value="6">6 — Severe</option>
      <option value="7">7 — Severe / constant</option>
    </Select>
  </Field>

  <Field label="Tremor (0–7)" inputId="ciwa-tremor">
    <Select id="ciwa-tremor" label="Tremor (0–7)" bind:value={s.tremor}>
      <option value="">— Select —</option>
      <option value="0">0 — None</option>
      <option value="1">1 — Very mild</option>
      <option value="2">2 — Mild</option>
      <option value="3">3 — Mild to moderate</option>
      <option value="4">4 — Moderate</option>
      <option value="5">5 — Moderately severe</option>
      <option value="6">6 — Severe</option>
      <option value="7">7 — Severe / constant</option>
    </Select>
  </Field>

  <Field label="Paroxysmal sweats (0–7)" inputId="ciwa-paroxysmalSweats">
    <Select
      id="ciwa-paroxysmalSweats"
      label="Paroxysmal sweats (0–7)"
      bind:value={s.paroxysmalSweats}
    >
      <option value="">— Select —</option>
      <option value="0">0 — None</option>
      <option value="1">1 — Very mild</option>
      <option value="2">2 — Mild</option>
      <option value="3">3 — Mild to moderate</option>
      <option value="4">4 — Moderate</option>
      <option value="5">5 — Moderately severe</option>
      <option value="6">6 — Severe</option>
      <option value="7">7 — Severe / constant</option>
    </Select>
  </Field>

  <Field label="Anxiety (0–7)" inputId="ciwa-anxiety">
    <Select id="ciwa-anxiety" label="Anxiety (0–7)" bind:value={s.anxiety}>
      <option value="">— Select —</option>
      <option value="0">0 — None</option>
      <option value="1">1 — Very mild</option>
      <option value="2">2 — Mild</option>
      <option value="3">3 — Mild to moderate</option>
      <option value="4">4 — Moderate</option>
      <option value="5">5 — Moderately severe</option>
      <option value="6">6 — Severe</option>
      <option value="7">7 — Severe / constant</option>
    </Select>
  </Field>

  <Field label="Agitation (0–7)" inputId="ciwa-agitation">
    <Select id="ciwa-agitation" label="Agitation (0–7)" bind:value={s.agitation}>
      <option value="">— Select —</option>
      <option value="0">0 — None</option>
      <option value="1">1 — Very mild</option>
      <option value="2">2 — Mild</option>
      <option value="3">3 — Mild to moderate</option>
      <option value="4">4 — Moderate</option>
      <option value="5">5 — Moderately severe</option>
      <option value="6">6 — Severe</option>
      <option value="7">7 — Severe / constant</option>
    </Select>
  </Field>

  <Field label="Tactile disturbances (0–7)" inputId="ciwa-tactileDisturbances">
    <Select
      id="ciwa-tactileDisturbances"
      label="Tactile disturbances (0–7)"
      bind:value={s.tactileDisturbances}
    >
      <option value="">— Select —</option>
      <option value="0">0 — None</option>
      <option value="1">1 — Very mild</option>
      <option value="2">2 — Mild</option>
      <option value="3">3 — Mild to moderate</option>
      <option value="4">4 — Moderate</option>
      <option value="5">5 — Moderately severe</option>
      <option value="6">6 — Severe</option>
      <option value="7">7 — Severe / constant</option>
    </Select>
  </Field>

  <Field label="Auditory disturbances (0–7)" inputId="ciwa-auditoryDisturbances">
    <Select
      id="ciwa-auditoryDisturbances"
      label="Auditory disturbances (0–7)"
      bind:value={s.auditoryDisturbances}
    >
      <option value="">— Select —</option>
      <option value="0">0 — None</option>
      <option value="1">1 — Very mild</option>
      <option value="2">2 — Mild</option>
      <option value="3">3 — Mild to moderate</option>
      <option value="4">4 — Moderate</option>
      <option value="5">5 — Moderately severe</option>
      <option value="6">6 — Severe</option>
      <option value="7">7 — Severe / constant</option>
    </Select>
  </Field>

  <Field label="Visual disturbances (0–7)" inputId="ciwa-visualDisturbances">
    <Select
      id="ciwa-visualDisturbances"
      label="Visual disturbances (0–7)"
      bind:value={s.visualDisturbances}
    >
      <option value="">— Select —</option>
      <option value="0">0 — None</option>
      <option value="1">1 — Very mild</option>
      <option value="2">2 — Mild</option>
      <option value="3">3 — Mild to moderate</option>
      <option value="4">4 — Moderate</option>
      <option value="5">5 — Moderately severe</option>
      <option value="6">6 — Severe</option>
      <option value="7">7 — Severe / constant</option>
    </Select>
  </Field>

  <Field label="Headache / fullness in head (0–7)" inputId="ciwa-headache">
    <Select id="ciwa-headache" label="Headache / fullness in head (0–7)" bind:value={s.headache}>
      <option value="">— Select —</option>
      <option value="0">0 — None</option>
      <option value="1">1 — Very mild</option>
      <option value="2">2 — Mild</option>
      <option value="3">3 — Mild to moderate</option>
      <option value="4">4 — Moderate</option>
      <option value="5">5 — Moderately severe</option>
      <option value="6">6 — Severe</option>
      <option value="7">7 — Severe / constant</option>
    </Select>
  </Field>

  <Field label="Orientation and clouding of sensorium (0–4)" inputId="ciwa-orientation">
    <Select
      id="ciwa-orientation"
      label="Orientation and clouding of sensorium (0–4)"
      bind:value={s.orientation}
    >
      <option value="">— Select —</option>
      <option value="0">0 — Oriented</option>
      <option value="1">1 — Cannot do serial additions / uncertain date</option>
      <option value="2">2 — Disoriented for date &lt;=2 days</option>
      <option value="3">3 — Disoriented for date &gt;2 days</option>
      <option value="4">4 — Disoriented for place and/or person</option>
    </Select>
  </Field>
</Fieldset>
