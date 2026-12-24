<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import { CheckboxGroup, CheckboxInput } from '@lilydesignsystem/svelte-headless';
  import Alert from '@lilydesignsystem/svelte-headless/Alert';
  import { resultStore } from '#lib/stores/result.svelte.js';

  const d = $state(resultStore.data);
</script>

<Fieldset legend="3. Validity Controls">
  <p class="hint">
    Pre-analytic validity controls. A skin-prick / intradermal test is only interpretable after an
    adequate antihistamine washout and with a valid positive histamine control.
  </p>

  <Field label="Validity controls">
    <CheckboxGroup label="Validity controls">
      <label>
        <CheckboxInput
          label="Antihistamines withheld for an adequate washout"
          bind:checked={d.antihistaminesWithheld}
        /> Antihistamines withheld for an adequate washout
      </label>
      <label>
        <CheckboxInput
          label="Positive histamine control produced an adequate weal"
          bind:checked={d.positiveControlValid}
        /> Positive histamine control produced an adequate weal
      </label>
    </CheckboxGroup>
  </Field>

  {#if !d.antihistaminesWithheld || !d.positiveControlValid}
    <Alert type="warning" heading="Validity controls incomplete">
      <p>
        Without an adequate antihistamine washout and a valid positive control, the test may be
        non-interpretable. Mark the test invalid on the reaction-summary step if appropriate.
      </p>
    </Alert>
  {/if}
</Fieldset>
