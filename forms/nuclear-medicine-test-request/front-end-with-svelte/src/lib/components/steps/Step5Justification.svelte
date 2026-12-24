<script lang="ts">
  import { request } from '#lib/stores/request.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { TextAreaInput, TextInput } from '@lilydesignsystem/svelte-headless';

  const d = request.data.justification;
</script>

<Fieldset legend="IR(ME)R justification">
  <p class="hint">
    Referrer justification statement for the exposure and the responsible supervising consultant.
  </p>

  <Field label="IR(ME)R justification statement" required inputId="irMeRJustification">
    <TextAreaInput
      autoResize
      id="irMeRJustification"
      label="IR(ME)R justification statement"
      rows={3}
      required
      bind:value={d.irMeRJustification}
    />
  </Field>

  <Field label="Supervising / responsible consultant" inputId="justificationSupervisingConsultant">
    <TextInput
      id="justificationSupervisingConsultant"
      label="Supervising / responsible consultant"
      bind:value={d.supervisingConsultant}
    />
  </Field>
</Fieldset>
