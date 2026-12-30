<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.flacc;
</script>

<Fieldset legend="Step 3 of 4 — FLACC behavioural domains (0–2 each)">
  <p class="hint">Observe the child for 1–5 minutes and rate each of the five behaviours.</p>

  <Field label="F — Face">
    <RadioGroup label="F — Face">
      <label>
        <input type="radio" class="radio-input" name="flacc-face" value="0" bind:group={s.face} />
        0 — No particular expression or smile
      </label>
      <label>
        <input type="radio" class="radio-input" name="flacc-face" value="1" bind:group={s.face} />
        1 — Occasional grimace/frown, withdrawn
      </label>
      <label>
        <input type="radio" class="radio-input" name="flacc-face" value="2" bind:group={s.face} />
        2 — Frequent/constant quivering chin, clenched jaw
      </label>
    </RadioGroup>
  </Field>

  <Field label="L — Legs">
    <RadioGroup label="L — Legs">
      <label>
        <input type="radio" class="radio-input" name="flacc-legs" value="0" bind:group={s.legs} />
        0 — Normal position or relaxed
      </label>
      <label>
        <input type="radio" class="radio-input" name="flacc-legs" value="1" bind:group={s.legs} />
        1 — Uneasy, restless, tense
      </label>
      <label>
        <input type="radio" class="radio-input" name="flacc-legs" value="2" bind:group={s.legs} />
        2 — Kicking or legs drawn up
      </label>
    </RadioGroup>
  </Field>

  <Field label="A — Activity">
    <RadioGroup label="A — Activity">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="flacc-activity"
          value="0"
          bind:group={s.activity}
        />
        0 — Lying quietly, moves easily
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="flacc-activity"
          value="1"
          bind:group={s.activity}
        />
        1 — Squirming, shifting back and forth, tense
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="flacc-activity"
          value="2"
          bind:group={s.activity}
        />
        2 — Arched, rigid, or jerking
      </label>
    </RadioGroup>
  </Field>

  <Field label="C — Cry">
    <RadioGroup label="C — Cry">
      <label>
        <input type="radio" class="radio-input" name="flacc-cry" value="0" bind:group={s.cry} />
        0 — No cry (awake or asleep)
      </label>
      <label>
        <input type="radio" class="radio-input" name="flacc-cry" value="1" bind:group={s.cry} />
        1 — Moans or whimpers, occasional complaint
      </label>
      <label>
        <input type="radio" class="radio-input" name="flacc-cry" value="2" bind:group={s.cry} />
        2 — Crying steadily, screams/sobs, frequent complaints
      </label>
    </RadioGroup>
  </Field>

  <Field label="C — Consolability">
    <RadioGroup label="C — Consolability">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="flacc-consolability"
          value="0"
          bind:group={s.consolability}
        />
        0 — Content, relaxed
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="flacc-consolability"
          value="1"
          bind:group={s.consolability}
        />
        1 — Reassured by occasional touching/hugging/talking
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="flacc-consolability"
          value="2"
          bind:group={s.consolability}
        />
        2 — Difficult to console or comfort
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
