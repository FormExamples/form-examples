<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Select from '@lilydesignsystem/svelte-headless/Select';

  const v = assessment.data.relationship;
</script>

<Fieldset legend="Step 5 of 6 — Relationship">
  <p class="hint">
    People within the prohibited degrees of relationship cannot marry or form a civil partnership.
  </p>

  <Field
    label="Are the parties closely related (within the prohibited degrees)?"
    inputId="relationship-closelyRelated"
  >
    <Select
      id="relationship-closelyRelated"
      label="Are the parties closely related (within the prohibited degrees)?"
      bind:value={v.closelyRelated}
    >
      <option value="">— Select —</option>
      <option value="yes">Yes</option>
      <option value="no">No</option>
    </Select>
  </Field>
</Fieldset>
