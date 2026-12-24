<script lang="ts">
  import { store } from '#lib/state.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { TextInput } from '@lilydesignsystem/svelte-headless';
  import Select from '@lilydesignsystem/svelte-headless/Select';
</script>

<Fieldset legend="Step 1 — Operation identification">
  <div class="field-grid">
    <Field label="Hospital" inputId="step-1-hospital" error={store.errors['step-1-hospital']}>
      <TextInput
        id="step-1-hospital"
        label="Hospital"
        bind:value={store.data.operation.hospital}
        aria-invalid={store.errors['step-1-hospital'] ? 'true' : undefined}
      />
    </Field>
    <Field label="Theatre / OR number">
      <TextInput label="Theatre / OR number" bind:value={store.data.operation.theatreNumber} />
    </Field>
    <Field label="List type">
      <Select label="List type" bind:value={store.data.operation.listType}>
        <option value="">—</option><option value="elective">Elective</option><option value="cepod">
          CEPOD / emergency list
        </option><option value="trauma">Trauma</option><option value="obstetric">
          Obstetric
        </option><option value="day-case">Day case</option><option value="endoscopy">
          Endoscopy
        </option>
      </Select>
    </Field>
    <Field label="Operation date">
      <input
        class="text-input"
        type="date"
        aria-label="Operation date"
        bind:value={store.data.operation.operationDate}
      />
    </Field>
    <Field label="Case start time">
      <input
        class="text-input"
        type="time"
        aria-label="Case start time"
        bind:value={store.data.operation.caseStartTime}
      />
    </Field>
    <Field label="Anaesthesia start">
      <input
        class="text-input"
        type="time"
        aria-label="Anaesthesia start"
        bind:value={store.data.operation.anaesthesiaStartTime}
      />
    </Field>
    <Field label="Knife to skin">
      <input
        class="text-input"
        type="time"
        aria-label="Knife to skin"
        bind:value={store.data.operation.knifeToSkinTime}
      />
    </Field>
    <Field label="End of surgery">
      <input
        class="text-input"
        type="time"
        aria-label="End of surgery"
        bind:value={store.data.operation.endOfSurgeryTime}
      />
    </Field>
    <Field label="Case end time">
      <input
        class="text-input"
        type="time"
        aria-label="Case end time"
        bind:value={store.data.operation.caseEndTime}
      />
    </Field>
  </div>
</Fieldset>
