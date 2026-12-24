<script lang="ts">
  import { store } from '#lib/state.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { TextInput } from '@lilydesignsystem/svelte-headless';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';
  import Select from '@lilydesignsystem/svelte-headless/Select';
</script>

<Fieldset legend="Step 9 — Drains, packs and specimens">
  <div class="field-grid">
    <Field label="Drains placed?">
      <Select label="Drains placed?" bind:value={store.data.drains.drainsPlaced}>
        <option value="">—</option><option value="yes">Yes</option><option value="no">No</option>
      </Select>
    </Field>
  </div>
  {#if store.data.drains.drainsPlaced === 'yes'}
    <div class="field-grid">
      <Field label="Drain site">
        <TextInput label="Drain site" bind:value={store.data.drains.drainSite} />
      </Field>
      <Field label="Output target (mL/24h)">
        <NumberInput
          label="Output target (mL/24h)"
          min={0}
          max={5000}
          bind:value={store.data.drains.drainOutputTargetMl}
        />
      </Field>
      <Field label="Drain removal plan">
        <TextInput label="Drain removal plan" bind:value={store.data.drains.drainRemovalPlan} />
      </Field>
    </div>
  {/if}
  <div class="field-grid">
    <Field label="Packs left in situ?">
      <Select label="Packs left in situ?" bind:value={store.data.drains.packsLeftInSitu}>
        <option value="">—</option><option value="yes">Yes</option><option value="no">No</option>
      </Select>
    </Field>
  </div>
  {#if store.data.drains.packsLeftInSitu === 'yes'}
    <div class="field-grid">
      <Field label="Pack count">
        <NumberInput
          label="Pack count"
          min={0}
          max={100}
          bind:value={store.data.drains.packCount}
        />
      </Field>
      <Field label="Removal by date">
        <input
          class="text-input"
          type="date"
          aria-label="Removal by date"
          bind:value={store.data.drains.packRemovalByDate}
        />
      </Field>
    </div>
  {/if}
  <div class="field-grid">
    <Field label="Urinary catheter?">
      <Select label="Urinary catheter?" bind:value={store.data.drains.urinaryCatheter}>
        <option value="">—</option><option value="yes">Yes</option><option value="no">No</option>
      </Select>
    </Field>
    <Field label="NG tube?">
      <Select label="NG tube?" bind:value={store.data.drains.ngTube}>
        <option value="">—</option><option value="yes">Yes</option><option value="no">No</option>
      </Select>
    </Field>
    <Field label="Specimens sent to pathology?">
      <Select label="Specimens sent to pathology?" bind:value={store.data.drains.specimensSent}>
        <option value="">—</option><option value="yes">Yes</option><option value="no">No</option>
      </Select>
    </Field>
  </div>
  {#if store.data.drains.specimensSent === 'yes'}
    <div class="field-grid">
      <Field label="Specimen label(s)">
        <TextInput label="Specimen label(s)" bind:value={store.data.drains.specimenLabel} />
      </Field>
      <Field label="Container">
        <TextInput label="Container" bind:value={store.data.drains.specimenContainer} />
      </Field>
      <Field label="Fixative">
        <TextInput label="Fixative" bind:value={store.data.drains.specimenFixative} />
      </Field>
      <Field label="Pathology destination">
        <TextInput
          label="Pathology destination"
          bind:value={store.data.drains.specimenDestination}
        />
      </Field>
      <Field label="Urgency">
        <Select label="Urgency" bind:value={store.data.drains.specimenUrgency}>
          <option value="">—</option><option value="urgent">Urgent</option><option value="routine">
            Routine
          </option>
        </Select>
      </Field>
    </div>
  {/if}
</Fieldset>
