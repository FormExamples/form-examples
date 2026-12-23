<script lang="ts">
  import type { AdditionalFlag, CompositeRisk } from '#lib/engine/types.js';
  import { resultText } from '#lib/engine/completeness.js';

  let {
    flags,
    risk,
    provisional
  }: { flags: AdditionalFlag[]; risk: CompositeRisk | ''; provisional: boolean } = $props();

  const riskClass = $derived(
    risk === 'critical'
      ? 'bg-error/10 border-error text-error-content'
      : risk === 'high'
        ? 'bg-warning/10 border-warning text-warning-content'
        : risk === 'moderate'
          ? 'bg-warning/10 border-warning text-warning-content'
          : risk === 'low'
            ? 'bg-success/10 border-success text-success-content'
            : 'bg-base-200 border-base-300 text-base-content'
  );
</script>

{#if flags.length > 0}
  <div class="border-l-4 {riskClass} p-4 my-4 rounded">
    <p class="font-semibold mb-2">Composite risk: {resultText(risk.toUpperCase(), provisional)}</p>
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
