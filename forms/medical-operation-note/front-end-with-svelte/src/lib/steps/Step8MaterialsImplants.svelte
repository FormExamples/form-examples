<script lang="ts">
  import { store } from '#lib/state.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { TextAreaInput, TextInput } from '@lilydesignsystem/svelte-headless';
  import Select from '@lilydesignsystem/svelte-headless/Select';
</script>

<Fieldset legend="Step 8 — Materials, implants and prostheses">
  <div class="field-grid">
    <Field label="Sutures used (type, gauge, count)" class="field-span-2">
      <TextAreaInput
        autoResize
        label="Sutures used (type, gauge, count)"
        rows={2}
        bind:value={store.data.materials.suturesUsed}
      />
    </Field>
    <Field label="Staples used">
      <TextInput label="Staples used" bind:value={store.data.materials.staplesUsed} />
    </Field>
    <Field label="Clips used">
      <TextInput label="Clips used" bind:value={store.data.materials.clipsUsed} />
    </Field>
    <Field label="Mesh used?">
      <Select label="Mesh used?" bind:value={store.data.materials.meshUsed}>
        <option value="">—</option><option value="yes">Yes</option><option value="no">No</option>
      </Select>
    </Field>
    <Field label="Screws used">
      <TextInput label="Screws used" bind:value={store.data.materials.screwsUsed} />
    </Field>
    <Field label="Plates used">
      <TextInput label="Plates used" bind:value={store.data.materials.platesUsed} />
    </Field>
    <Field label="Prosthetic joint?">
      <Select label="Prosthetic joint?" bind:value={store.data.materials.prostheticJoint}>
        <option value="">—</option><option value="yes">Yes</option><option value="no">No</option>
      </Select>
    </Field>
    <Field label="Vascular graft placed?">
      <Select label="Vascular graft placed?" bind:value={store.data.materials.vascularGraft}>
        <option value="">—</option><option value="yes">Yes</option><option value="no">No</option>
      </Select>
    </Field>
  </div>
  <h3 class="step-subhead">Implant traceability</h3>
  <div class="field-grid">
    <Field label="Lot number">
      <TextInput label="Lot number" bind:value={store.data.materials.implantLot} />
    </Field>
    <Field label="Serial number">
      <TextInput label="Serial number" bind:value={store.data.materials.implantSerial} />
    </Field>
    <Field label="Batch number">
      <TextInput label="Batch number" bind:value={store.data.materials.implantBatch} />
    </Field>
    <Field label="Expiry">
      <input
        class="text-input"
        type="date"
        aria-label="Expiry"
        bind:value={store.data.materials.implantExpiry}
      />
    </Field>
    <Field label="Manufacturer">
      <TextInput label="Manufacturer" bind:value={store.data.materials.manufacturer} />
    </Field>
    <Field label="Implant registry submitted?">
      <Select
        label="Implant registry submitted?"
        bind:value={store.data.materials.registrySubmitted}
      >
        <option value="">—</option><option value="yes">Yes</option><option value="no">
          No
        </option><option value="na">N/A</option>
      </Select>
    </Field>
  </div>
</Fieldset>
