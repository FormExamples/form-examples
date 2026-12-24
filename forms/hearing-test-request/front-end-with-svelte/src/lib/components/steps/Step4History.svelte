<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import { TextAreaInput } from '@lilydesignsystem/svelte-headless';
  import { request } from '#lib/stores/request.svelte.js';

  const d = request.data.request;
</script>

<Fieldset legend="4. History">
  <p class="hint">Relevant medical, otological, and noise-exposure history.</p>

  <Field label="Relevant history" inputId="relevantHistory">
    <TextAreaInput
      autoResize
      id="relevantHistory"
      label="Relevant history"
      rows={4}
      placeholder="Relevant medical / otological / noise-exposure history and context for the request…"
      bind:value={d.relevantHistory}
    />
  </Field>
</Fieldset>
