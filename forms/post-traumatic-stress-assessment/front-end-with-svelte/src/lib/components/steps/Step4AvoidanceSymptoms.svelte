<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import PclRating from '#lib/components/ui/PclRating.svelte';

  const c = assessment.data.clusterCAvoidance;
</script>

<Fieldset legend="Avoidance Symptoms (DSM-5 Cluster C)">
  <p class="hint">In the past month, how much were you bothered by:</p>
  <PclRating
    label="6. Avoiding memories, thoughts, or feelings related to the stressful experience?"
    name="c6"
    bind:value={c.item6AvoidingMemoriesThoughtsFeelings}
  />
  <PclRating
    label="7. Avoiding external reminders of the stressful experience (for example people, places, conversations, activities, objects, or situations)?"
    name="c7"
    bind:value={c.item7AvoidingExternalReminders}
  />
</Fieldset>
