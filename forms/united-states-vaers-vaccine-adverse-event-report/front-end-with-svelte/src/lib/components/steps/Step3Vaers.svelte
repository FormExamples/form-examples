<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.vaers;
</script>

<Fieldset legend="Step 3 of 4 — VAERS seriousness &amp; traceability criteria">
  <p class="hint">Assess federal serious adverse-event criteria and vaccine lot documentation.</p>

  <Field label="Life-threatening reaction (e.g. anaphylaxis) or death?">
    <RadioGroup label="Life-threatening reaction (e.g. anaphylaxis) or death?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="vaers-lifeThreateningOrDeath"
          value="no"
          bind:group={s.lifeThreateningOrDeath}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="vaers-lifeThreateningOrDeath"
          value="yes"
          bind:group={s.lifeThreateningOrDeath}
        />
        Yes
      </label>
    </RadioGroup>
  </Field>

  <Field label="Inpatient hospitalization, permanent disability, or congenital anomaly?">
    <RadioGroup label="Inpatient hospitalization, permanent disability, or congenital anomaly?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="vaers-hospitalizationOrDisability"
          value="no"
          bind:group={s.hospitalizationOrDisability}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="vaers-hospitalizationOrDisability"
          value="yes"
          bind:group={s.hospitalizationOrDisability}
        />
        Yes
      </label>
    </RadioGroup>
  </Field>

  <Field label="Required ED or urgent medical visit?">
    <RadioGroup label="Required ED or urgent medical visit?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="vaers-erOrDoctorVisit"
          value="no"
          bind:group={s.erOrDoctorVisit}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="vaers-erOrDoctorVisit"
          value="yes"
          bind:group={s.erOrDoctorVisit}
        />
        Yes
      </label>
    </RadioGroup>
  </Field>

  <Field
    label="In the VAERS Table of Reportable Events (within its time interval), or a package-insert contraindication to further doses?"
  >
    <RadioGroup
      label="In the VAERS Table of Reportable Events (within its time interval), or a package-insert contraindication to further doses?"
    >
      <label>
        <input
          type="radio"
          class="radio-input"
          name="vaers-reportableTableEvent"
          value="no"
          bind:group={s.reportableTableEvent}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="vaers-reportableTableEvent"
          value="yes"
          bind:group={s.reportableTableEvent}
        />
        Yes
      </label>
    </RadioGroup>
  </Field>

  <Field label="Vaccine manufacturer, brand, lot number, and injection site recorded?">
    <RadioGroup label="Vaccine manufacturer, brand, lot number, and injection site recorded?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="vaers-vaccineLotRecorded"
          value="yes"
          bind:group={s.vaccineLotRecorded}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="vaers-vaccineLotRecorded"
          value="no"
          bind:group={s.vaccineLotRecorded}
        />
        No
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
