<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '#lib/components/ui/Fieldset.svelte';
  import Select from '#lib/components/ui/Select.svelte';

  const d = assessment.data.promGrc;

  const grcOptions = [
    { value: '-3', label: '-3 — Very much worse' },
    { value: '-2', label: '-2 — Much worse' },
    { value: '-1', label: '-1 — Somewhat worse' },
    { value: '0', label: '0 — About the same' },
    { value: '1', label: '+1 — Somewhat better' },
    { value: '2', label: '+2 — Much better' },
    { value: '3', label: '+3 — Very much better' }
  ];

  // A <select> holds a string and the model a number. These read and write the
  // store itself: a local copy would show a restored draft as blank, then overwrite it.
  const selected = {
    get change() {
      return d.globalRatingOfChange === null ? '' : String(d.globalRatingOfChange);
    },
    set change(value) {
      d.globalRatingOfChange =
        value === '' ? null : (Number(value) as -3 | -2 | -1 | 0 | 1 | 2 | 3);
    }
  };
</script>

<Fieldset
  title="PROM — Global Rating of Change"
  description="Patient's overall assessment of change since the start of this episode of care"
>
  <div class="mb-6">
    <label for="grc" class="mb-2 block text-sm font-medium text-base-content/80">
      Compared to before this episode of care began, how would you describe your overall health now?
    </label>
    <select
      id="grc"
      name="grc"
      bind:value={selected.change}
      class="w-full rounded-lg border border-base-300 px-3 py-2 text-sm shadow-sm focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
    >
      <option value="">-- Select --</option>
      {#each grcOptions as opt (opt.value)}
        <option value={opt.value}>{opt.label}</option>
      {/each}
    </select>
  </div>

  <Select
    label="How would you rate your health in general right now?"
    name="selfRatedHealth"
    options={[
      { value: 'excellent', label: 'Excellent' },
      { value: 'very_good', label: 'Very Good' },
      { value: 'good', label: 'Good' },
      { value: 'fair', label: 'Fair' },
      { value: 'poor', label: 'Poor' }
    ]}
    bind:value={d.selfRatedHealth}
  />
</Fieldset>
