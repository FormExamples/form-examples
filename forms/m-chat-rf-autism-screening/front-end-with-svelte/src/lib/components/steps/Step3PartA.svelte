<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.partA;
</script>

<Fieldset legend="Step 3 of 5 — M-CHAT-R items 1–10">
  <p class="hint">Answer how the child usually behaves (items 2 and 5 are reverse-scored).</p>

  <Field label="1. Follows when you point at something across the room">
    <RadioGroup label="1. Follows when you point at something across the room">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="partA-q1FollowsPoint"
          value="yes"
          bind:group={s.q1FollowsPoint}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="partA-q1FollowsPoint"
          value="no"
          bind:group={s.q1FollowsPoint}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="2. Ever wondered if child might be deaf (reverse-scored)">
    <RadioGroup label="2. Ever wondered if child might be deaf (reverse-scored)">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="partA-q2SuspectedDeaf"
          value="yes"
          bind:group={s.q2SuspectedDeaf}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="partA-q2SuspectedDeaf"
          value="no"
          bind:group={s.q2SuspectedDeaf}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="3. Plays pretend or make-believe">
    <RadioGroup label="3. Plays pretend or make-believe">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="partA-q3PretendPlay"
          value="yes"
          bind:group={s.q3PretendPlay}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="partA-q3PretendPlay"
          value="no"
          bind:group={s.q3PretendPlay}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="4. Likes climbing on things">
    <RadioGroup label="4. Likes climbing on things">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="partA-q4ClimbsThings"
          value="yes"
          bind:group={s.q4ClimbsThings}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="partA-q4ClimbsThings"
          value="no"
          bind:group={s.q4ClimbsThings}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="5. Makes unusual finger movements near eyes (reverse-scored)">
    <RadioGroup label="5. Makes unusual finger movements near eyes (reverse-scored)">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="partA-q5UnusualFingerMovements"
          value="yes"
          bind:group={s.q5UnusualFingerMovements}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="partA-q5UnusualFingerMovements"
          value="no"
          bind:group={s.q5UnusualFingerMovements}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="6. Points with one finger to ask for something">
    <RadioGroup label="6. Points with one finger to ask for something">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="partA-q6PointsToAsk"
          value="yes"
          bind:group={s.q6PointsToAsk}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="partA-q6PointsToAsk"
          value="no"
          bind:group={s.q6PointsToAsk}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="7. Points with one finger to show something interesting">
    <RadioGroup label="7. Points with one finger to show something interesting">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="partA-q7PointsToShow"
          value="yes"
          bind:group={s.q7PointsToShow}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="partA-q7PointsToShow"
          value="no"
          bind:group={s.q7PointsToShow}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="8. Interested in other children">
    <RadioGroup label="8. Interested in other children">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="partA-q8InterestInChildren"
          value="yes"
          bind:group={s.q8InterestInChildren}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="partA-q8InterestInChildren"
          value="no"
          bind:group={s.q8InterestInChildren}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="9. Shows you things by bringing or holding them up to share">
    <RadioGroup label="9. Shows you things by bringing or holding them up to share">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="partA-q9ShowsObjects"
          value="yes"
          bind:group={s.q9ShowsObjects}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="partA-q9ShowsObjects"
          value="no"
          bind:group={s.q9ShowsObjects}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="10. Responds when you call their name">
    <RadioGroup label="10. Responds when you call their name">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="partA-q10RespondsToName"
          value="yes"
          bind:group={s.q10RespondsToName}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="partA-q10RespondsToName"
          value="no"
          bind:group={s.q10RespondsToName}
        />
        No
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
