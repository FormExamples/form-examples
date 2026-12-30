<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { CheckboxInput } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data;
</script>

<Fieldset legend="Step 3 of 4 — Structured obstetric findings">
  <p class="hint">Select any critical, major, or moderate findings identified on the scan.</p>

  <Field label="Suspected ectopic pregnancy" inputId="findings-ectopicPregnancy">
    <CheckboxInput
      id="findings-ectopicPregnancy"
      label="Suspected ectopic pregnancy"
      bind:checked={s.ectopicPregnancy}
    />
  </Field>

  <Field
    label="Absent fetal cardiac activity (miscarriage / IUFD)"
    inputId="findings-absentCardiacActivity"
  >
    <CheckboxInput
      id="findings-absentCardiacActivity"
      label="Absent fetal cardiac activity (miscarriage / IUFD)"
      bind:checked={s.absentCardiacActivity}
    />
  </Field>

  <Field label="Suspected vasa praevia" inputId="findings-vasaPraevia">
    <CheckboxInput
      id="findings-vasaPraevia"
      label="Suspected vasa praevia"
      bind:checked={s.vasaPraevia}
    />
  </Field>

  <Field
    label="Absent or reversed end-diastolic umbilical Doppler flow"
    inputId="findings-absentReversedDoppler"
  >
    <CheckboxInput
      id="findings-absentReversedDoppler"
      label="Absent or reversed end-diastolic umbilical Doppler flow"
      bind:checked={s.absentReversedDoppler}
    />
  </Field>

  <Field label="Low-lying placenta / placenta praevia" inputId="findings-placentaPraevia">
    <CheckboxInput
      id="findings-placentaPraevia"
      label="Low-lying placenta / placenta praevia"
      bind:checked={s.placentaPraevia}
    />
  </Field>

  <Field
    label="Suspected fetal growth restriction (EFW &lt; 10th centile)"
    inputId="findings-fetalGrowthRestriction"
  >
    <CheckboxInput
      id="findings-fetalGrowthRestriction"
      label="Suspected fetal growth restriction (EFW &lt; 10th centile)"
      bind:checked={s.fetalGrowthRestriction}
    />
  </Field>

  <Field label="Suspected structural fetal anomaly" inputId="findings-structuralAnomaly">
    <CheckboxInput
      id="findings-structuralAnomaly"
      label="Suspected structural fetal anomaly"
      bind:checked={s.structuralAnomaly}
    />
  </Field>

  <Field label="Oligohydramnios (reduced amniotic fluid)" inputId="findings-oligohydramnios">
    <CheckboxInput
      id="findings-oligohydramnios"
      label="Oligohydramnios (reduced amniotic fluid)"
      bind:checked={s.oligohydramnios}
    />
  </Field>

  <Field label="Shortened cervical length (&lt; 25 mm)" inputId="findings-shortenedCervix">
    <CheckboxInput
      id="findings-shortenedCervix"
      label="Shortened cervical length (&lt; 25 mm)"
      bind:checked={s.shortenedCervix}
    />
  </Field>

  <Field label="Breech / non-cephalic presentation" inputId="findings-breechPresentation">
    <CheckboxInput
      id="findings-breechPresentation"
      label="Breech / non-cephalic presentation"
      bind:checked={s.breechPresentation}
    />
  </Field>
</Fieldset>
