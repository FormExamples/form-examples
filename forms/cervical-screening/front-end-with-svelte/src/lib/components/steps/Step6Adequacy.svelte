<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Select from '@lilydesignsystem/svelte-headless/Select';

  const a = assessment.data.adequacy;
</script>

<Fieldset legend="Step 6 of 9 — Sample adequacy">
  <p class="hint">
    Check prior results for referral or repeat sampling. Allow at least 3 months before a repeat.
  </p>

  <Field label="Sample adequacy" inputId="adequacy-sampleAdequacy">
    <Select id="adequacy-sampleAdequacy" label="Sample adequacy" bind:value={a.sampleAdequacy}>
      <option value="">— Select —</option>
      <option value="adequate">Adequate</option>
      <option value="inadequate">Inadequate / unsatisfactory</option>
    </Select>
  </Field>

  {#if a.sampleAdequacy === 'inadequate'}
    <Field label="Reason inadequate" inputId="adequacy-inadequateReason">
      <Select
        id="adequacy-inadequateReason"
        label="Reason inadequate"
        bind:value={a.inadequateReason}
      >
        <option value="">— Select —</option>
        <option value="insufficient-cells">Insufficient cells</option>
        <option value="obscuring-blood">Obscuring blood</option>
        <option value="inflammation">Inflammation</option>
        <option value="labelling">Labelling error</option>
        <option value="other">Other</option>
      </Select>
    </Field>
  {/if}
</Fieldset>
