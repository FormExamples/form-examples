<script lang="ts">
  import { store } from '#lib/state.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { TextAreaInput, TextInput } from '@lilydesignsystem/svelte-headless';
  import Select from '@lilydesignsystem/svelte-headless/Select';
</script>

<Fieldset legend="Step 11 — Post-operative plan">
  <div class="field-grid">
    <Field label="Pre-op planned destination">
      <Select
        label="Pre-op planned destination"
        bind:value={store.data.postOp.preOpPlannedDestination}
      >
        <option value="">—</option><option value="day-case">Day-case discharge</option><option
          value="ward"
        >
          Ward
        </option><option value="pacu">PACU</option><option value="enhanced-care">
          Enhanced care
        </option><option value="hdu">HDU</option><option value="icu">ICU</option>
      </Select>
    </Field>
    <Field label="Actual recovery destination">
      <Select
        label="Actual recovery destination"
        bind:value={store.data.postOp.recoveryDestination}
      >
        <option value="">—</option><option value="day-case">Day-case discharge</option><option
          value="ward"
        >
          Ward
        </option><option value="pacu">PACU</option><option value="enhanced-care">
          Enhanced care
        </option><option value="hdu">HDU</option><option value="icu">ICU</option>
      </Select>
    </Field>
    <Field label="Monitoring frequency">
      <TextInput label="Monitoring frequency" bind:value={store.data.postOp.monitoringFrequency} />
    </Field>
    <Field label="IV fluids plan" class="field-span-2">
      <TextAreaInput
        autoResize
        label="IV fluids plan"
        rows={2}
        bind:value={store.data.postOp.ivFluidsPlan}
      />
    </Field>
    <Field label="Analgesia plan" class="field-span-2">
      <TextAreaInput
        autoResize
        label="Analgesia plan"
        rows={2}
        bind:value={store.data.postOp.analgesiaPlan}
      />
    </Field>
    <Field label="Antibiotics plan" class="field-span-2">
      <TextAreaInput
        autoResize
        label="Antibiotics plan"
        rows={2}
        bind:value={store.data.postOp.antibioticsPlan}
      />
    </Field>
    <Field label="VTE prophylaxis plan" class="field-span-2">
      <TextAreaInput
        autoResize
        label="VTE prophylaxis plan"
        rows={2}
        bind:value={store.data.postOp.vteProphylaxisPlan}
      />
    </Field>
    <Field label="Diet plan">
      <TextInput label="Diet plan" bind:value={store.data.postOp.dietPlan} />
    </Field>
    <Field label="Mobilisation plan">
      <TextInput label="Mobilisation plan" bind:value={store.data.postOp.mobilisationPlan} />
    </Field>
    <Field label="Wound care plan" class="field-span-2">
      <TextAreaInput
        autoResize
        label="Wound care plan"
        rows={2}
        bind:value={store.data.postOp.woundCarePlan}
      />
    </Field>
    <Field label="Drain removal plan">
      <TextInput label="Drain removal plan" bind:value={store.data.postOp.drainRemovalPlan} />
    </Field>
    <Field label="Follow-up plan" class="field-span-2">
      <TextAreaInput
        autoResize
        label="Follow-up plan"
        rows={2}
        bind:value={store.data.postOp.followUpPlan}
      />
    </Field>
    <Field label="Special instructions" class="field-span-2">
      <TextAreaInput
        autoResize
        label="Special instructions"
        rows={2}
        bind:value={store.data.postOp.specialInstructions}
      />
    </Field>
    <Field label="WHO Sign-Out completed?">
      <Select label="WHO Sign-Out completed?" bind:value={store.data.postOp.whoSignOutCompleted}>
        <option value="">—</option><option value="yes">Yes</option><option value="no">No</option>
      </Select>
    </Field>
    <Field label="Team debrief completed?">
      <Select label="Team debrief completed?" bind:value={store.data.postOp.debriefCompleted}>
        <option value="">—</option><option value="yes">Yes</option><option value="no">No</option>
      </Select>
    </Field>
  </div>
</Fieldset>
