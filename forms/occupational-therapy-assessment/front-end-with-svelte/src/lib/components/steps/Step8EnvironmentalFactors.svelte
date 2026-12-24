<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { TextAreaInput } from '@lilydesignsystem/svelte-headless';

  const e = assessment.data.environmentalFactors;
</script>

<Fieldset legend="Environmental Factors">
  <p class="hint">
    Describe the environments where you live, work, and participate in the community.
  </p>

  <Field label="Home Environment" inputId="homeEnvironment">
    <TextAreaInput
      autoResize
      id="homeEnvironment"
      label="Home Environment"
      rows={3}
      placeholder="Describe your home setup, accessibility, any barriers or hazards..."
      bind:value={e.homeEnvironment}
    />
  </Field>

  <Field label="Work/School Environment" inputId="workEnvironment">
    <TextAreaInput
      autoResize
      id="workEnvironment"
      label="Work/School Environment"
      rows={3}
      placeholder="Describe your workplace/school setup, accessibility, ergonomics..."
      bind:value={e.workEnvironment}
    />
  </Field>

  <Field label="Community Access" inputId="communityAccess">
    <TextAreaInput
      autoResize
      id="communityAccess"
      label="Community Access"
      rows={3}
      placeholder="Describe your access to community resources, transportation, shops, healthcare..."
      bind:value={e.communityAccess}
    />
  </Field>

  <Field label="Assistive Devices" inputId="assistiveDevices">
    <TextAreaInput
      autoResize
      id="assistiveDevices"
      label="Assistive Devices"
      rows={3}
      placeholder="List any assistive devices currently used or needed..."
      bind:value={e.assistiveDevices}
    />
  </Field>

  <Field label="Social Support" inputId="socialSupport">
    <TextAreaInput
      autoResize
      id="socialSupport"
      label="Social Support"
      rows={3}
      placeholder="Describe available social support..."
      bind:value={e.socialSupport}
    />
  </Field>
</Fieldset>
