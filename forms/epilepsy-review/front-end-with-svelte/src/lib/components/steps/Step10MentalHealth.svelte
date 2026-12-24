<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Select from '@lilydesignsystem/svelte-headless/Select';

  const mh = assessment.data.mentalHealth;
</script>

<Fieldset legend="Step 10 of 11 — Mental health">
  <p class="hint">Mood, anxiety and depression screening, and any suicidality concern.</p>

  <Field
    label="Mental-health concern"
    description="Suicidality raises a high-priority flag; other concerns raise a medium flag."
    inputId="mentalHealth-mentalHealthConcern"
  >
    <Select
      id="mentalHealth-mentalHealthConcern"
      aria-describedby="mentalHealth-mentalHealthConcern-desc"
      label="Mental-health concern"
      bind:value={mh.mentalHealthConcern}
    >
      <option value="">— Select —</option>
      <option value="none">None</option>
      <option value="low-mood">Low mood</option>
      <option value="anxiety">Anxiety</option>
      <option value="depression">Depression</option>
      <option value="suicidality">Suicidality</option>
    </Select>
  </Field>
</Fieldset>
