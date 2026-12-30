<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Select from '@lilydesignsystem/svelte-headless/Select';

  const s = assessment.data.bishop;
</script>

<Fieldset legend="Step 3 of 4 — Bishop Score pelvic findings (0–13)">
  <p class="hint">Record all five cervical and fetal station parameters.</p>

  <Field label="Cervical dilation" inputId="bishop-dilation">
    <Select id="bishop-dilation" label="Cervical dilation" bind:value={s.dilation}>
      <option value="">— Select —</option>
      <option value="0">0 — Closed</option>
      <option value="1">1 — 1–2 cm</option>
      <option value="2">2 — 3–4 cm</option>
      <option value="3">3 — &gt;=5 cm</option>
    </Select>
  </Field>

  <Field label="Cervical effacement" inputId="bishop-effacement">
    <Select id="bishop-effacement" label="Cervical effacement" bind:value={s.effacement}>
      <option value="">— Select —</option>
      <option value="0">0 — 0–30%</option>
      <option value="1">1 — 40–50%</option>
      <option value="2">2 — 60–70%</option>
      <option value="3">3 — &gt;=80%</option>
    </Select>
  </Field>

  <Field label="Fetal station" inputId="bishop-station">
    <Select id="bishop-station" label="Fetal station" bind:value={s.station}>
      <option value="">— Select —</option>
      <option value="0">0 — -3</option>
      <option value="1">1 — -2</option>
      <option value="2">2 — -1 or 0</option>
      <option value="3">3 — +1 or +2</option>
    </Select>
  </Field>

  <Field label="Cervical consistency" inputId="bishop-consistency">
    <Select id="bishop-consistency" label="Cervical consistency" bind:value={s.consistency}>
      <option value="">— Select —</option>
      <option value="0">0 — Firm</option>
      <option value="1">1 — Medium</option>
      <option value="2">2 — Soft</option>
    </Select>
  </Field>

  <Field label="Cervical position" inputId="bishop-position">
    <Select id="bishop-position" label="Cervical position" bind:value={s.position}>
      <option value="">— Select —</option>
      <option value="0">0 — Posterior</option>
      <option value="1">1 — Mid-position</option>
      <option value="2">2 — Anterior</option>
    </Select>
  </Field>
</Fieldset>
