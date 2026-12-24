<script lang="ts">
  import { store } from '#lib/state.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { TextAreaInput } from '@lilydesignsystem/svelte-headless';
  import Select from '@lilydesignsystem/svelte-headless/Select';
</script>

<Fieldset legend="Step 7 — Operative findings and technique">
  <div class="field-grid">
    <Field label="Operative technique (numbered step-by-step)" class="field-span-2">
      <TextAreaInput
        autoResize
        label="Operative technique (numbered step-by-step)"
        rows={6}
        bind:value={store.data.findings.techniqueSteps}
      />
    </Field>
    <Field label="Pathology found" class="field-span-2">
      <TextAreaInput
        autoResize
        label="Pathology found"
        rows={3}
        bind:value={store.data.findings.pathologyFound}
      />
    </Field>
    <Field label="Anatomical anomalies" class="field-span-2">
      <TextAreaInput
        autoResize
        label="Anatomical anomalies"
        rows={2}
        bind:value={store.data.findings.anatomicalAnomalies}
      />
    </Field>
    <Field label="Intra-operative photographs taken?">
      <Select
        label="Intra-operative photographs taken?"
        bind:value={store.data.findings.photographsTaken}
      >
        <option value="">—</option><option value="yes">Yes</option><option value="no">No</option>
      </Select>
    </Field>
    <Field label="Frozen section requested?">
      <Select
        label="Frozen section requested?"
        bind:value={store.data.findings.frozenSectionRequested}
      >
        <option value="">—</option><option value="yes">Yes</option><option value="no">No</option>
      </Select>
    </Field>
  </div>
</Fieldset>
