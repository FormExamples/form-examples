<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import { CheckboxGroup, CheckboxInput } from '@lilydesignsystem/svelte-headless';
  import Alert from '@lilydesignsystem/svelte-headless/Alert';
  import { requestStore } from '#lib/stores/request.svelte.js';

  const d = requestStore.data.safety;
</script>

<Fieldset legend="6. Patient Safety">
  <p class="hint">Patient-safety factors affecting phlebotomy and specimen handling.</p>

  <Field label="Safety factors">
    <CheckboxGroup label="Safety factors">
      <label>
        <CheckboxInput label="Known blood-borne virus" bind:checked={d.knownBloodBorneVirus} />
        Known blood-borne virus
      </label>
      <label>
        <CheckboxInput label="Difficult venous access" bind:checked={d.difficultVenousAccess} />
        Difficult venous access
      </label>
    </CheckboxGroup>
  </Field>

  {#if d.knownBloodBorneVirus}
    <Alert type="warning" heading="Blood-borne-virus precaution">
      <p>
        Apply standard / enhanced phlebotomy precautions and label the sample as a biohazard per
        local policy.
      </p>
    </Alert>
  {/if}

  <Field label="Questions asked">
    <CheckboxGroup label="Questions asked">
      <label>
        <CheckboxInput
          label="All patient-safety questions asked: anything not ticked does not apply"
          bind:checked={d.screenComplete}
        />
        All patient-safety questions asked: anything not ticked does not apply
      </label>
    </CheckboxGroup>
  </Field>
</Fieldset>
