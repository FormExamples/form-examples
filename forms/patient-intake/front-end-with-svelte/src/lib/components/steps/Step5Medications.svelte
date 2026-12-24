<script lang="ts">
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import MedicationEntry from '#lib/components/ui/MedicationEntry.svelte';

  import { assessment } from '#lib/stores/assessment.svelte.js';
</script>

<Fieldset legend="Current Medications">
  <p class="hint">
    List all medications you currently take, including over-the-counter and supplements
  </p>
  <MedicationEntry bind:medications={assessment.data.medications} />
  {#if assessment.data.medications.length === 0}
    <p class="mt-3 text-sm text-base-content/60">
      No medications added. Click the button above to add one, or proceed to next step if you take
      none.
    </p>
  {/if}
</Fieldset>
