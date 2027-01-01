<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { TextAreaInput, CheckboxInput } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data;
</script>

<Fieldset legend="Step 2 of 4 — Procedure details">
  <p class="hint">
    Record the GI endoscopy modality, anatomical extent, preparation quality, and sedation.
  </p>

  <Field label="Endoscopy procedure" required inputId="procedure-procedure">
    <Select id="procedure-procedure" label="Endoscopy procedure" required bind:value={s.procedure}>
      <option value="">— Select —</option>
      <option value="ogd">OGD / gastroscopy</option>
      <option value="colonoscopy">Colonoscopy</option>
      <option value="flexible-sigmoidoscopy">Flexible sigmoidoscopy</option>
      <option value="ercp">ERCP</option>
      <option value="eus">Endoscopic ultrasound (EUS)</option>
      <option value="capsule">Capsule endoscopy</option>
      <option value="other">Other</option>
    </Select>
  </Field>

  <Field label="Anatomical extent reached" inputId="procedure-extentReached">
    <Select
      id="procedure-extentReached"
      label="Anatomical extent reached"
      bind:value={s.extentReached}
    >
      <option value="">— Select —</option>
      <option value="d2-duodenum">Second part of duodenum (D2)</option>
      <option value="caecum">Caecum</option>
      <option value="terminal-ileum">Terminal ileum</option>
      <option value="biliary-tree">Biliary / pancreatic duct</option>
      <option value="incomplete">Incomplete</option>
    </Select>
  </Field>

  <Field label="Mucosal visibility / preparation quality" inputId="procedure-preparationQuality">
    <Select
      id="procedure-preparationQuality"
      label="Mucosal visibility / preparation quality"
      bind:value={s.preparationQuality}
    >
      <option value="">— Select —</option>
      <option value="excellent">Excellent</option>
      <option value="good">Good</option>
      <option value="adequate">Adequate</option>
      <option value="poor">Poor / obscured</option>
    </Select>
  </Field>

  <Field label="Sedation / analgesia administered" inputId="procedure-sedationUsed">
    <CheckboxInput
      id="procedure-sedationUsed"
      label="Sedation / analgesia administered"
      bind:checked={s.sedationUsed}
    />
  </Field>

  <Field label="Clinical history &amp; indication" inputId="procedure-clinicalHistory">
    <TextAreaInput
      autoResize
      id="procedure-clinicalHistory"
      label="Clinical history &amp; indication"
      placeholder="Indication and clinical question..."
      bind:value={s.clinicalHistory}
    />
  </Field>
</Fieldset>
