<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import { TextAreaInput } from '@lilydesignsystem/svelte-headless';
  import { request } from '#lib/stores/request.svelte.js';
  import { bodyRegionLabel, indicationLabel, contrastLabel } from '#lib/engine/utils.js';

  const data = request.data;
</script>

<Fieldset legend="8. Review and Submit">
  <p class="hint">Add any notes, then submit to compute the four-axis grade and safety flags.</p>

  <div class="rounded-lg border border-base-300 bg-base-100 p-4 text-sm">
    <dl class="grid grid-cols-1 gap-2 sm:grid-cols-2">
      <div>
        <dt class="font-medium text-base-content/70">Patient</dt>
        <dd>{`${data.patient.givenName} ${data.patient.familyName}`.trim() || 'Not set'}</dd>
      </div>
      <div>
        <dt class="font-medium text-base-content/70">NHS number</dt>
        <dd>{data.patient.nhsNumber || 'Not set'}</dd>
      </div>
      <div>
        <dt class="font-medium text-base-content/70">Body region</dt>
        <dd>{bodyRegionLabel(data.request.bodyRegion)}</dd>
      </div>
      <div>
        <dt class="font-medium text-base-content/70">Indication</dt>
        <dd>{indicationLabel(data.request.primaryIndication)}</dd>
      </div>
      <div>
        <dt class="font-medium text-base-content/70">Contrast</dt>
        <dd>{contrastLabel(data.contrast.contrastRequired)}</dd>
      </div>
      <div>
        <dt class="font-medium text-base-content/70">Requested urgency</dt>
        <dd>{data.triage.urgency || 'Not set'}</dd>
      </div>
    </dl>
  </div>

  <Field label="Notes" inputId="notes">
    <TextAreaInput
      autoResize
      id="notes"
      label="Notes"
      rows={3}
      placeholder="Any additional notes for the vetting radiologist…"
      bind:value={data.triage.notes}
    />
  </Field>
</Fieldset>
