<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.criteria;
</script>

<Fieldset legend="Step 3 of 4 — 2023 Duke-ISCVID pathologic, major &amp; minor criteria">
  <p class="hint">
    Assess pathologic confirmation, both major domains, and all five minor domains.
  </p>

  <Field
    label="Pathologic criteria met (microorganisms or active endocarditis on valve/embolus histology)"
  >
    <RadioGroup
      label="Pathologic criteria met (microorganisms or active endocarditis on valve/embolus histology)"
    >
      <label>
        <input
          type="radio"
          class="radio-input"
          name="criteria-pathologicCriteria"
          value="no"
          bind:group={s.pathologicCriteria}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="criteria-pathologicCriteria"
          value="yes"
          bind:group={s.pathologicCriteria}
        />
        Yes (Definite IE)
      </label>
    </RadioGroup>
  </Field>

  <Field
    label="Major 1 — Microbiology (2+ positive cultures with typical IE organisms, Coxiella, or PCR/FISH)"
  >
    <RadioGroup
      label="Major 1 — Microbiology (2+ positive cultures with typical IE organisms, Coxiella, or PCR/FISH)"
    >
      <label>
        <input
          type="radio"
          class="radio-input"
          name="criteria-majorMicrobiology"
          value="no"
          bind:group={s.majorMicrobiology}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="criteria-majorMicrobiology"
          value="yes"
          bind:group={s.majorMicrobiology}
        />
        Yes (Major)
      </label>
    </RadioGroup>
  </Field>

  <Field
    label="Major 2 — Imaging / Surgical (vegetation, abscess, dehiscence on echo/CT/FDG-PET or direct inspection)"
  >
    <RadioGroup
      label="Major 2 — Imaging / Surgical (vegetation, abscess, dehiscence on echo/CT/FDG-PET or direct inspection)"
    >
      <label>
        <input
          type="radio"
          class="radio-input"
          name="criteria-majorImagingOrSurgical"
          value="no"
          bind:group={s.majorImagingOrSurgical}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="criteria-majorImagingOrSurgical"
          value="yes"
          bind:group={s.majorImagingOrSurgical}
        />
        Yes (Major)
      </label>
    </RadioGroup>
  </Field>

  <Field
    label="Minor 1 — Predisposition (prosthetic valve, CIED, prior IE, valvular/congenital heart disease, IVDU)"
  >
    <RadioGroup
      label="Minor 1 — Predisposition (prosthetic valve, CIED, prior IE, valvular/congenital heart disease, IVDU)"
    >
      <label>
        <input
          type="radio"
          class="radio-input"
          name="criteria-minorPredisposition"
          value="no"
          bind:group={s.minorPredisposition}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="criteria-minorPredisposition"
          value="yes"
          bind:group={s.minorPredisposition}
        />
        Yes (Minor)
      </label>
    </RadioGroup>
  </Field>

  <Field label="Minor 2 — Fever &gt;= 38.0 °C (100.4 °F)">
    <RadioGroup label="Minor 2 — Fever &gt;= 38.0 °C (100.4 °F)">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="criteria-minorFever"
          value="no"
          bind:group={s.minorFever}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="criteria-minorFever"
          value="yes"
          bind:group={s.minorFever}
        />
        Yes (Minor)
      </label>
    </RadioGroup>
  </Field>

  <Field
    label="Minor 3 — Vascular phenomena (arterial emboli, septic pulmonary infarcts, mycotic aneurysm, Janeway)"
  >
    <RadioGroup
      label="Minor 3 — Vascular phenomena (arterial emboli, septic pulmonary infarcts, mycotic aneurysm, Janeway)"
    >
      <label>
        <input
          type="radio"
          class="radio-input"
          name="criteria-minorVascular"
          value="no"
          bind:group={s.minorVascular}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="criteria-minorVascular"
          value="yes"
          bind:group={s.minorVascular}
        />
        Yes (Minor)
      </label>
    </RadioGroup>
  </Field>

  <Field
    label="Minor 4 — Immunologic phenomena (glomerulonephritis, Osler nodes, Roth spots, rheumatoid factor)"
  >
    <RadioGroup
      label="Minor 4 — Immunologic phenomena (glomerulonephritis, Osler nodes, Roth spots, rheumatoid factor)"
    >
      <label>
        <input
          type="radio"
          class="radio-input"
          name="criteria-minorImmunologic"
          value="no"
          bind:group={s.minorImmunologic}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="criteria-minorImmunologic"
          value="yes"
          bind:group={s.minorImmunologic}
        />
        Yes (Minor)
      </label>
    </RadioGroup>
  </Field>

  <Field label="Minor 5 — Microbiologic evidence not meeting a major criterion">
    <RadioGroup label="Minor 5 — Microbiologic evidence not meeting a major criterion">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="criteria-minorMicrobiology"
          value="no"
          bind:group={s.minorMicrobiology}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="criteria-minorMicrobiology"
          value="yes"
          bind:group={s.minorMicrobiology}
        />
        Yes (Minor)
      </label>
    </RadioGroup>
  </Field>

  <Field
    label="Minor 6 — Imaging: abnormal PET/CT within 3 months of prosthetic valve, graft or device lead implantation"
  >
    <RadioGroup
      label="Minor 6 — Imaging: abnormal PET/CT within 3 months of prosthetic valve, graft or device lead implantation"
    >
      <label>
        <input
          type="radio"
          class="radio-input"
          name="criteria-minorImaging"
          value="no"
          bind:group={s.minorImaging}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="criteria-minorImaging"
          value="yes"
          bind:group={s.minorImaging}
        />
        Yes (Minor)
      </label>
    </RadioGroup>
  </Field>

  <Field
    label="Minor 7 — Physical examination: new valvular regurgitation on auscultation, echocardiography not available"
  >
    <RadioGroup
      label="Minor 7 — Physical examination: new valvular regurgitation on auscultation, echocardiography not available"
    >
      <label>
        <input
          type="radio"
          class="radio-input"
          name="criteria-minorPhysicalExam"
          value="no"
          bind:group={s.minorPhysicalExam}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="criteria-minorPhysicalExam"
          value="yes"
          bind:group={s.minorPhysicalExam}
        />
        Yes (Minor)
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
