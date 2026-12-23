<script lang="ts">
  import type { AdditionalFlag, CompositeRisk } from '#lib/engine/types.js';
  import { compositeRiskColor, compositeRiskText } from '#lib/engine/utils.js';

  let {
    flags,
    risk,
    provisional = false
  }: { flags: AdditionalFlag[]; risk: CompositeRisk | ''; provisional?: boolean } = $props();

  const riskClass = $derived(compositeRiskColor(risk));
</script>

{#if flags.length > 0}
  <div class="border-l-4 {riskClass} p-4 my-4 rounded">
    <p class="font-semibold mb-2">Composite risk: {compositeRiskText(risk, provisional)}</p>
    <ul class="list-disc list-inside text-sm space-y-1">
      {#each flags as f (f.flagId)}
        <li>
          <span class="font-medium">[{f.priority.toUpperCase()}]</span>
          {f.description} — {f.suggestedAction}
        </li>
      {/each}
    </ul>
  </div>
{/if}
