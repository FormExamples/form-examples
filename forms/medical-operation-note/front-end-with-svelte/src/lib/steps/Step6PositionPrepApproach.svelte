<script lang="ts">
  import { store } from '#lib/state.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { TextInput } from '@lilydesignsystem/svelte-headless';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';
  import Select from '@lilydesignsystem/svelte-headless/Select';
</script>

<Fieldset legend="Step 6 — Position, prep and approach">
  <div class="field-grid">
    <Field label="Patient position">
      <Select label="Patient position" bind:value={store.data.approach.patientPosition}>
        <option value="">—</option><option value="supine">Supine</option><option value="prone">
          Prone
        </option><option value="lateral">Lateral</option><option value="lithotomy">
          Lithotomy
        </option><option value="jackknife">Jackknife</option><option value="beach-chair">
          Beach chair
        </option><option value="trendelenburg">Trendelenburg</option><option
          value="reverse-trendelenburg"
        >
          Reverse Trendelenburg
        </option>
      </Select>
    </Field>
    <Field label="Pressure-area protection">
      <TextInput
        label="Pressure-area protection"
        bind:value={store.data.approach.pressureAreaProtection}
      />
    </Field>
    <Field label="Prep solution">
      <TextInput label="Prep solution" bind:value={store.data.approach.prepSolution} />
    </Field>
    <Field label="Drapes">
      <TextInput label="Drapes" bind:value={store.data.approach.drapes} />
    </Field>
    <Field label="Surgical approach">
      <Select label="Surgical approach" bind:value={store.data.approach.surgicalApproach}>
        <option value="">—</option><option value="open">Open</option><option value="laparoscopic">
          Laparoscopic
        </option><option value="endoscopic">Endoscopic</option><option value="arthroscopic">
          Arthroscopic
        </option><option value="robotic">Robotic-assisted</option><option value="percutaneous">
          Percutaneous
        </option>
      </Select>
    </Field>
    <Field label="Incision type">
      <TextInput label="Incision type" bind:value={store.data.approach.incisionType} />
    </Field>
    <Field label="Incision length (cm)">
      <NumberInput
        label="Incision length (cm)"
        min={0}
        max={100}
        step={0.1}
        bind:value={store.data.approach.incisionLengthCm}
      />
    </Field>
    <Field label="Table tilt">
      <TextInput label="Table tilt" bind:value={store.data.approach.tableTilt} />
    </Field>
    <Field label="Tourniquet used?">
      <Select label="Tourniquet used?" bind:value={store.data.approach.tourniquetUsed}>
        <option value="">—</option><option value="yes">Yes</option><option value="no">No</option>
      </Select>
    </Field>
  </div>
  {#if store.data.approach.tourniquetUsed === 'yes'}
    <div class="field-grid">
      <Field label="Tourniquet site">
        <TextInput label="Tourniquet site" bind:value={store.data.approach.tourniquetSite} />
      </Field>
      <Field label="Tourniquet pressure (mmHg)">
        <NumberInput
          label="Tourniquet pressure (mmHg)"
          min={0}
          max={500}
          bind:value={store.data.approach.tourniquetPressureMmHg}
        />
      </Field>
      <Field label="Time on">
        <input
          class="text-input"
          type="time"
          aria-label="Time on"
          bind:value={store.data.approach.tourniquetTimeOn}
        />
      </Field>
      <Field label="Time off">
        <input
          class="text-input"
          type="time"
          aria-label="Time off"
          bind:value={store.data.approach.tourniquetTimeOff}
        />
      </Field>
    </div>
  {/if}
</Fieldset>
