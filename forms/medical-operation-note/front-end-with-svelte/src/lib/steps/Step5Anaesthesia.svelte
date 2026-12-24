<script lang="ts">
  import { store } from '#lib/state.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { TextAreaInput, TextInput } from '@lilydesignsystem/svelte-headless';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';
  import Select from '@lilydesignsystem/svelte-headless/Select';
</script>

<Fieldset legend="Step 5 — Anaesthesia">
  <div class="field-grid">
    <Field label="Anaesthesia type">
      <Select label="Anaesthesia type" bind:value={store.data.anaesthesia.type}>
        <option value="">—</option><option value="ga">General anaesthesia</option><option
          value="regional"
        >
          Regional
        </option><option value="neuraxial">Neuraxial (spinal / epidural)</option><option
          value="sedation"
        >
          Sedation
        </option><option value="mac">Monitored anaesthesia care (MAC)</option><option value="local">
          Local infiltration
        </option>
      </Select>
    </Field>
    <Field label="Airway">
      <Select label="Airway" bind:value={store.data.anaesthesia.airway}>
        <option value="">—</option><option value="face-mask">Face mask</option><option
          value="supraglottic"
        >
          Supraglottic device
        </option><option value="ett">Endotracheal tube</option><option value="awake-foi">
          Awake fibreoptic intubation
        </option><option value="surgical-airway">Surgical airway</option><option value="na">
          N/A
        </option>
      </Select>
    </Field>
    <Field label="Induction agent">
      <TextInput label="Induction agent" bind:value={store.data.anaesthesia.inductionAgent} />
    </Field>
    <Field label="Maintenance agent">
      <TextInput label="Maintenance agent" bind:value={store.data.anaesthesia.maintenanceAgent} />
    </Field>
    <Field label="Neuromuscular blockade">
      <TextInput
        label="Neuromuscular blockade"
        bind:value={store.data.anaesthesia.neuromuscularBlockade}
      />
    </Field>
    <Field label="Regional block details" class="field-span-2">
      <TextAreaInput
        autoResize
        label="Regional block details"
        rows={2}
        bind:value={store.data.anaesthesia.regionalBlockDetails}
      />
    </Field>
    <Field label="Lines and monitoring" class="field-span-2">
      <TextAreaInput
        autoResize
        label="Lines and monitoring"
        rows={2}
        bind:value={store.data.anaesthesia.linesAndMonitoring}
      />
    </Field>
  </div>
  <h3 class="step-subhead">Intra-operative fluids</h3>
  <div class="field-grid">
    <Field label="Crystalloid (mL)">
      <NumberInput
        label="Crystalloid (mL)"
        min={0}
        max={20000}
        bind:value={store.data.anaesthesia.crystalloidMl}
      />
    </Field>
    <Field label="Colloid (mL)">
      <NumberInput
        label="Colloid (mL)"
        min={0}
        max={10000}
        bind:value={store.data.anaesthesia.colloidMl}
      />
    </Field>
    <Field label="Blood products (total) (mL)">
      <NumberInput
        label="Blood products (total) (mL)"
        min={0}
        max={20000}
        bind:value={store.data.anaesthesia.bloodMl}
      />
    </Field>
    <Field label="Anaesthetic event">
      <Select label="Anaesthetic event" bind:value={store.data.anaesthesia.anaestheticEvent}>
        <option value="">—</option><option value="none">No anaesthetic event</option><option
          value="failed-intubation"
        >
          Failed intubation
        </option><option value="awareness">Awareness under anaesthesia</option><option
          value="anaphylaxis"
        >
          Anaphylaxis
        </option><option value="malignant-hyperthermia">Malignant hyperthermia</option><option
          value="sux-apnoea"
        >
          Suxamethonium apnoea
        </option><option value="aspiration">Pulmonary aspiration</option><option
          value="dental-injury"
        >
          Dental injury
        </option><option value="hypotension">Sustained intra-op hypotension</option><option
          value="other"
        >
          Other
        </option>
      </Select>
    </Field>
  </div>
</Fieldset>
