<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { CheckboxGroup, CheckboxInput } from '@lilydesignsystem/svelte-headless';
  import { request } from '#lib/stores/request.svelte.js';

  const d = request.data.symptoms;
</script>

<Fieldset legend="4. Symptoms">
  <p class="hint">
    Presenting symptoms and functional class. Syncope and NYHA class drive the urgency and priority
    axes.
  </p>

  <Field label="Symptoms present">
    <CheckboxGroup label="Symptoms present">
      <label>
        <CheckboxInput label="Breathlessness" bind:checked={d.breathlessness} /> Breathlessness
      </label>
      <label><CheckboxInput label="Chest pain" bind:checked={d.chestPain} /> Chest pain</label>
      <label>
        <CheckboxInput label="Palpitations" bind:checked={d.palpitations} /> Palpitations
      </label>
      <label>
        <CheckboxInput label="Syncope / blackout" bind:checked={d.syncope} /> Syncope / blackout
      </label>
      <label>
        <CheckboxInput label="Peripheral oedema" bind:checked={d.oedema} /> Peripheral oedema
      </label>
    </CheckboxGroup>
  </Field>

  <Field
    label="NYHA functional class"
    inputId="nyhaClass"
    description="New York Heart Association class for breathlessness."
  >
    <Select
      id="nyhaClass"
      aria-describedby="nyhaClass-desc"
      label="NYHA functional class"
      bind:value={d.nyhaClass}
    >
      <option value="">Select…</option>
      <option value="i">Class I — no limitation</option>
      <option value="ii">Class II — slight limitation</option>
      <option value="iii">Class III — marked limitation</option>
      <option value="iv">Class IV — symptoms at rest</option>
    </Select>
  </Field>
</Fieldset>
