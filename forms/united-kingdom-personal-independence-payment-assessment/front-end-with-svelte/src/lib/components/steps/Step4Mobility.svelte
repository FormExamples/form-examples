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
      <option value="0">0 — Can plan and follow a journey unaided</option>
      <option value="4">4 — Needs prompting for any journey to avoid overwhelming distress</option>
      <option value="8">8 — Cannot plan the route of a journey</option>
      <option value="10">
        10 — Cannot follow an unfamiliar route alone, or cannot undertake any journey because of
        distress
      </option>
      <option value="12">12 — Cannot follow a familiar route alone</option>
    </Select>
  </Field>

  <Field label="12. Moving around" inputId="mobility-movingAround">
    <Select id="mobility-movingAround" label="12. Moving around" bind:value={s.movingAround}>
      <option value="">— Select —</option>
      <option value="0">0 — Can stand and move more than 200 metres</option>
      <option value="4">4 — Can move more than 50 but no more than 200 metres</option>
      <option value="8">8 — Can move more than 20 but no more than 50 metres unaided</option>
      <option value="10">10 — Can move more than 20 but no more than 50 metres with an aid</option>
      <option value="12">
        12 — Can move no more than 20 metres, or cannot stand or move 1 metre
      </option>
    </Select>
  </Field>
</Fieldset>
