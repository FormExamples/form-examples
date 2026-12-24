<script lang="ts">
  import { request } from '#lib/stores/request.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { TextAreaInput } from '@lilydesignsystem/svelte-headless';

  const d = request.data.priorImaging;
</script>

<Fieldset legend="Prior imaging">
  <p class="hint">Relevant previous imaging available for comparison.</p>

  <Field label="Relevant previous imaging" inputId="relevantPreviousImaging">
    <TextAreaInput
      autoResize
      id="relevantPreviousImaging"
      label="Relevant previous imaging"
      rows={3}
      placeholder="e.g. CT chest 2026-01-12 — indeterminate nodule."
      bind:value={d.relevantPreviousImaging}
    />
  </Field>
</Fieldset>
