<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Select from '@lilydesignsystem/svelte-headless/Select';

  const s = assessment.data.mobility;
</script>

<Fieldset legend="Step 4 of 5 — Mobility activities (11–12)">
  <p class="hint">Score planning/following journeys and moving around.</p>

  <Field label="11. Planning and following journeys" inputId="mobility-planningFollowingJourneys">
    <Select
      id="mobility-planningFollowingJourneys"
      label="11. Planning and following journeys"
      bind:value={s.planningFollowingJourneys}
    >
      <option value="">— Select —</option>
      <option value="0">0 — Independent (&gt;200 m / plans journeys)</option>
      <option value="4">4 — Needs prompting or walks 50–200 m</option>
      <option value="8">8 — Walks 20–50 m / psychological distress</option>
      <option value="10">10 — Cannot follow unfamiliar journey / walks 20–50 m aided</option>
      <option value="12">12 — Cannot follow any journey / cannot stand or move &gt;20 m</option>
    </Select>
  </Field>

  <Field label="12. Moving around" inputId="mobility-movingAround">
    <Select id="mobility-movingAround" label="12. Moving around" bind:value={s.movingAround}>
      <option value="">— Select —</option>
      <option value="0">0 — Independent (&gt;200 m / plans journeys)</option>
      <option value="4">4 — Needs prompting or walks 50–200 m</option>
      <option value="8">8 — Walks 20–50 m / psychological distress</option>
      <option value="10">10 — Cannot follow unfamiliar journey / walks 20–50 m aided</option>
      <option value="12">12 — Cannot follow any journey / cannot stand or move &gt;20 m</option>
    </Select>
  </Field>
</Fieldset>
