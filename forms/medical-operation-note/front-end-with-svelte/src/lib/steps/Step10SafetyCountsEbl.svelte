<script lang="ts">
  import { store } from '#lib/state.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { TextAreaInput } from '@lilydesignsystem/svelte-headless';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';
  import Select from '@lilydesignsystem/svelte-headless/Select';
</script>

<Fieldset legend="Step 10 — Safety, counts, EBL and complications">
  <h3 class="step-subhead">Swab count</h3>
  <div class="field-grid">
    <Field label="Swab — first count">
      <NumberInput
        label="Swab — first count"
        min={0}
        max={999}
        bind:value={store.data.safety.swabCountFirst}
      />
    </Field>
    <Field label="Swab — final count">
      <NumberInput
        label="Swab — final count"
        min={0}
        max={999}
        bind:value={store.data.safety.swabCountFinal}
      />
    </Field>
    <Field label="Swab — agreed?">
      <Select label="Swab — agreed?" bind:value={store.data.safety.swabCountAgreed}>
        <option value="">—</option><option value="yes">Yes</option><option value="no">No</option>
      </Select>
    </Field>
  </div>
  <h3 class="step-subhead">Needle count</h3>
  <div class="field-grid">
    <Field label="Needle — first count">
      <NumberInput
        label="Needle — first count"
        min={0}
        max={999}
        bind:value={store.data.safety.needleCountFirst}
      />
    </Field>
    <Field label="Needle — final count">
      <NumberInput
        label="Needle — final count"
        min={0}
        max={999}
        bind:value={store.data.safety.needleCountFinal}
      />
    </Field>
    <Field label="Needle — agreed?">
      <Select label="Needle — agreed?" bind:value={store.data.safety.needleCountAgreed}>
        <option value="">—</option><option value="yes">Yes</option><option value="no">No</option>
      </Select>
    </Field>
  </div>
  <h3 class="step-subhead">Instrument count</h3>
  <div class="field-grid">
    <Field label="Instrument — first count">
      <NumberInput
        label="Instrument — first count"
        min={0}
        max={999}
        bind:value={store.data.safety.instrumentCountFirst}
      />
    </Field>
    <Field label="Instrument — final count">
      <NumberInput
        label="Instrument — final count"
        min={0}
        max={999}
        bind:value={store.data.safety.instrumentCountFinal}
      />
    </Field>
    <Field label="Instrument — agreed?">
      <Select label="Instrument — agreed?" bind:value={store.data.safety.instrumentCountAgreed}>
        <option value="">—</option><option value="yes">Yes</option><option value="no">No</option>
      </Select>
    </Field>
    <Field label="Count discrepancy resolution" class="field-span-2">
      <TextAreaInput
        autoResize
        label="Count discrepancy resolution"
        rows={2}
        bind:value={store.data.safety.countDiscrepancyResolution}
      />
    </Field>
  </div>
  <h3 class="step-subhead">Blood loss &amp; transfusion</h3>
  <div class="field-grid">
    <Field label="Estimated blood loss (mL)">
      <NumberInput
        label="Estimated blood loss (mL)"
        min={0}
        max={30000}
        bind:value={store.data.safety.estimatedBloodLossMl}
      />
    </Field>
    <Field label="PRBC (units)">
      <NumberInput
        label="PRBC (units)"
        min={0}
        max={100}
        bind:value={store.data.safety.transfusionPrbcUnits}
      />
    </Field>
    <Field label="FFP (units)">
      <NumberInput
        label="FFP (units)"
        min={0}
        max={100}
        bind:value={store.data.safety.transfusionFfpUnits}
      />
    </Field>
    <Field label="Platelets (units)">
      <NumberInput
        label="Platelets (units)"
        min={0}
        max={100}
        bind:value={store.data.safety.transfusionPlateletsUnits}
      />
    </Field>
    <Field label="Cryoprecipitate (units)">
      <NumberInput
        label="Cryoprecipitate (units)"
        min={0}
        max={100}
        bind:value={store.data.safety.transfusionCryoUnits}
      />
    </Field>
    <Field label="Massive haemorrhage protocol activated?">
      <Select
        label="Massive haemorrhage protocol activated?"
        bind:value={store.data.safety.massiveHaemorrhageProtocolActivated}
      >
        <option value="">—</option><option value="yes">Yes</option><option value="no">No</option>
      </Select>
    </Field>
  </div>
  <h3 class="step-subhead">Complications</h3>
  <div class="field-grid">
    <Field label="Intra-operative complication?">
      <Select
        label="Intra-operative complication?"
        bind:value={store.data.safety.intraOpComplication}
      >
        <option value="">—</option><option value="yes">Yes</option><option value="no">No</option>
      </Select>
    </Field>
  </div>
  {#if store.data.safety.intraOpComplication === 'yes'}
    <div class="field-grid">
      <Field label="Description" class="field-span-2">
        <TextAreaInput
          autoResize
          label="Description"
          rows={2}
          bind:value={store.data.safety.complicationDescription}
        />
      </Field>
      <Field label="Clavien-Dindo grade">
        <Select label="Clavien-Dindo grade" bind:value={store.data.safety.clavienDindoGrade}>
          <option value="">—</option><option value="0">0 — No deviation</option><option value="I">
            I — Minor deviation
          </option><option value="II">
            II — Pharmacological intervention / transfusion
          </option><option value="IIIa">IIIa — Intervention, not under GA</option><option
            value="IIIb"
          >
            IIIb — Intervention, under GA
          </option><option value="IVa">IVa — Single-organ life-threatening</option><option
            value="IVb"
          >
            IVb — Multi-organ life-threatening
          </option><option value="V">V — Death</option>
        </Select>
      </Field>
    </div>
  {/if}
  <div class="field-grid">
    <Field label="Never-event flagged?">
      <Select label="Never-event flagged?" bind:value={store.data.safety.neverEventFlagged}>
        <option value="">—</option><option value="yes">Yes</option><option value="no">No</option>
      </Select>
    </Field>
  </div>
  {#if store.data.safety.neverEventFlagged === 'yes'}
    <div class="field-grid">
      <Field label="Never-event type">
        <Select label="Never-event type" bind:value={store.data.safety.neverEventType}>
          <option value="">—</option><option value="wrong-site">Wrong-site surgery</option><option
            value="wrong-side"
          >
            Wrong-side surgery
          </option><option value="wrong-patient">Wrong-patient surgery</option><option
            value="wrong-procedure"
          >
            Wrong-procedure surgery
          </option><option value="wrong-implant">Wrong-implant</option><option
            value="retained-item"
          >
            Retained foreign object
          </option>
        </Select>
      </Field>
    </div>
  {/if}
  <div class="field-grid">
    <Field label="Retained item suspected?">
      <Select label="Retained item suspected?" bind:value={store.data.safety.retainedItemSuspected}>
        <option value="">—</option><option value="yes">Yes</option><option value="no">No</option>
      </Select>
    </Field>
    <Field label="Conversion to open?">
      <Select label="Conversion to open?" bind:value={store.data.safety.conversionToOpen}>
        <option value="">—</option><option value="yes">Yes</option><option value="no">
          No
        </option><option value="na">N/A</option>
      </Select>
    </Field>
    <Field label="Intra-op cardiac/resp arrest?">
      <Select label="Intra-op cardiac/resp arrest?" bind:value={store.data.safety.intraOpArrest}>
        <option value="">—</option><option value="yes">Yes</option><option value="no">No</option>
      </Select>
    </Field>
    <Field label="Equipment problem?">
      <Select label="Equipment problem?" bind:value={store.data.safety.equipmentProblem}>
        <option value="">—</option><option value="yes">Yes</option><option value="no">No</option>
      </Select>
    </Field>
    <Field label="Sterility breach?">
      <Select label="Sterility breach?" bind:value={store.data.safety.sterilityBreach}>
        <option value="">—</option><option value="yes">Yes</option><option value="no">No</option>
      </Select>
    </Field>
  </div>
</Fieldset>
