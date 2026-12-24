<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { CheckboxGroup, CheckboxInput } from '@lilydesignsystem/svelte-headless';
  import { requestStore } from '#lib/stores/result.svelte.js';

  let d = $derived(requestStore.data);
</script>

<Fieldset legend="4. Symptoms">
  <p class="hint">Presenting symptoms, chest-pain character, and functional class.</p>

  <Field label="Symptoms present">
    <CheckboxGroup label="Symptoms present">
      <label>
        <CheckboxInput label="Chest pain" bind:checked={d.symptoms.symptomChestPain} /> Chest pain
      </label>
      <label>
        <CheckboxInput label="Breathlessness" bind:checked={d.symptoms.symptomBreathlessness} /> Breathlessness
      </label>
      <label>
        <CheckboxInput label="Palpitations" bind:checked={d.symptoms.symptomPalpitations} /> Palpitations
      </label>
      <label>
        <CheckboxInput label="Syncope / blackout" bind:checked={d.symptoms.symptomSyncope} /> Syncope
        / blackout
      </label>
      <label>
        <CheckboxInput label="Peripheral oedema" bind:checked={d.symptoms.symptomOedema} /> Peripheral
        oedema
      </label>
    </CheckboxGroup>
  </Field>

  {#if d.symptoms.symptomChestPain}
    <Field
      label="Chest pain character"
      inputId="chestPainCharacter"
      description="Angina typicality model."
    >
      <Select
        id="chestPainCharacter"
        aria-describedby="chestPainCharacter-desc"
        label="Chest pain character"
        bind:value={d.symptoms.chestPainCharacter}
      >
        <option value="">Select…</option>
        <option value="typical-angina">Typical angina</option>
        <option value="atypical">Atypical</option>
        <option value="non-anginal">Non-anginal</option>
        <option value="none">None</option>
      </Select>
    </Field>
  {/if}

  {#if d.symptoms.symptomBreathlessness}
    <Field
      label="NYHA functional class"
      inputId="nyhaClass"
      description="New York Heart Association class for breathlessness."
    >
      <Select
        id="nyhaClass"
        aria-describedby="nyhaClass-desc"
        label="NYHA functional class"
        bind:value={d.symptoms.nyhaClass}
      >
        <option value="">Select…</option>
        <option value="i">Class I — no limitation</option>
        <option value="ii">Class II — slight limitation</option>
        <option value="iii">Class III — marked limitation</option>
        <option value="iv">Class IV — symptoms at rest</option>
      </Select>
    </Field>
  {/if}
</Fieldset>
