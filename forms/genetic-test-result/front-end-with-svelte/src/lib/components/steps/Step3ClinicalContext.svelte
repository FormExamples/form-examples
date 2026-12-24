<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import { TextAreaInput, TextInput } from '@lilydesignsystem/svelte-headless';
  import { resultStore } from '#lib/stores/result.svelte.js';

  const d = resultStore.data;
</script>

<Fieldset legend="3. Clinical Context">
  <p class="hint">The clinical question and the relevant inheritance pattern.</p>

  <Field label="Clinical history" inputId="clinicalHistory">
    <TextAreaInput
      autoResize
      id="clinicalHistory"
      label="Clinical history"
      rows={4}
      placeholder="Clinical history, phenotype, and the question the test was performed to answer…"
      bind:value={d.clinicalHistory}
    />
  </Field>

  <Field
    label="Inheritance pattern"
    inputId="inheritancePattern"
    description="e.g. autosomal dominant, autosomal recessive, X-linked, mitochondrial."
  >
    <TextInput
      id="inheritancePattern"
      aria-describedby="inheritancePattern-desc"
      label="Inheritance pattern"
      placeholder="e.g. Autosomal dominant"
      bind:value={d.inheritancePattern}
    />
  </Field>
</Fieldset>
