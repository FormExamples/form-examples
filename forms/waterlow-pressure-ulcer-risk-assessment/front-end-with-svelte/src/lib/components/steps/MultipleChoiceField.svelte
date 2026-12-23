<script lang="ts">
  import { CheckboxGroup } from '@lilydesignsystem/svelte-headless';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { options } from '#lib/engine/utils.js';
  import { chosenOptions, toggleOption } from '#lib/engine/waterlow-rules.js';

  let {
    field,
    label,
    value = $bindable()
  }: {
    /** Key of the category in the option lists and point maps. */
    field: string;
    label: string;
    value: string[];
  } = $props();

  const chosen = $derived(chosenOptions(value));
</script>

<Field {label} description="Tick every option that applies.">
  <CheckboxGroup {label}>
    {#each options[field] as opt (opt.value)}
      <label>
        <input
          type="checkbox"
          class="checkbox-input"
          name={field}
          value={opt.value}
          checked={chosen.includes(opt.value)}
          onchange={(e) => (value = toggleOption(field, value, opt.value, e.currentTarget.checked))}
        />
        {opt.label}
      </label>
    {/each}
  </CheckboxGroup>
</Field>
