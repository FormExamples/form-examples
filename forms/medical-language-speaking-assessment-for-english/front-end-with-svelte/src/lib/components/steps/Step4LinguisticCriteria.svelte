<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import { linguisticCriteria } from '#lib/engine/rules.js';
  import { gradeOET } from '#lib/engine/oet-grader.js';
  import { scoreText } from '#lib/engine/utils.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const rolePlays = [
    { key: 'linguisticRolePlay1', number: 1 },
    { key: 'linguisticRolePlay2', number: 2 }
  ] as const;

  const total = $derived(gradeOET(assessment.data).linguisticTotal);
</script>

<Fieldset legend="Linguistic criteria rating">
  <p class="hint">
    Rate each linguistic criterion from 0 to 6, separately for each role-play. 0 is below the lowest
    descriptor; 6 approaches an expert speaker. The mean of the two role-plays counts.
  </p>
  {#each linguisticCriteria() as c (c.id)}
    {#each rolePlays as rp (rp.key)}
      <Field label="{c.label} (role-play {rp.number})" description={c.description}>
        <RadioGroup label="{c.label} (role-play {rp.number}), 0 to 6">
          {#each c.anchors as a (a.value)}
            <label title={a.description}>
              <input
                type="radio"
                class="radio-input"
                name="{rp.key}-{c.dataField}"
                value={a.value}
                bind:group={assessment.data[rp.key][c.dataField]}
              />
              {a.label}
            </label>
          {/each}
        </RadioGroup>
      </Field>
    {/each}
  {/each}
  <p class="subtotal">Linguistic total: <strong>{scoreText(total, 24)}</strong></p>
</Fieldset>

<style>
  .subtotal {
    margin-top: 1rem;
    font-size: 0.95rem;
  }
</style>
