<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.partB;
</script>

<Fieldset legend="Step 4 of 5 — M-CHAT-R items 11–20">
  <p class="hint">Complete items 11–20 (item 12 is reverse-scored).</p>

  <Field label="11. Smiles back when you smile at them">
    <RadioGroup label="11. Smiles back when you smile at them">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="partB-q11SmilesBack"
          value="yes"
          bind:group={s.q11SmilesBack}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="partB-q11SmilesBack"
          value="no"
          bind:group={s.q11SmilesBack}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="12. Gets upset by everyday noises (reverse-scored)">
    <RadioGroup label="12. Gets upset by everyday noises (reverse-scored)">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="partB-q12UpsetByNoise"
          value="yes"
          bind:group={s.q12UpsetByNoise}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="partB-q12UpsetByNoise"
          value="no"
          bind:group={s.q12UpsetByNoise}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="13. Walks independently">
    <RadioGroup label="13. Walks independently">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="partB-q13Walks"
          value="yes"
          bind:group={s.q13Walks}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="partB-q13Walks"
          value="no"
          bind:group={s.q13Walks}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="14. Looks you in the eye when talking/playing/dressing">
    <RadioGroup label="14. Looks you in the eye when talking/playing/dressing">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="partB-q14EyeContact"
          value="yes"
          bind:group={s.q14EyeContact}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="partB-q14EyeContact"
          value="no"
          bind:group={s.q14EyeContact}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="15. Tries to copy what you do">
    <RadioGroup label="15. Tries to copy what you do">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="partB-q15CopiesActions"
          value="yes"
          bind:group={s.q15CopiesActions}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="partB-q15CopiesActions"
          value="no"
          bind:group={s.q15CopiesActions}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="16. Turns head to look at what you are looking at">
    <RadioGroup label="16. Turns head to look at what you are looking at">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="partB-q16LooksWhereYouLook"
          value="yes"
          bind:group={s.q16LooksWhereYouLook}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="partB-q16LooksWhereYouLook"
          value="no"
          bind:group={s.q16LooksWhereYouLook}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="17. Tries to get you to watch them">
    <RadioGroup label="17. Tries to get you to watch them">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="partB-q17SeeksAttention"
          value="yes"
          bind:group={s.q17SeeksAttention}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="partB-q17SeeksAttention"
          value="no"
          bind:group={s.q17SeeksAttention}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="18. Understands when you tell them to do something">
    <RadioGroup label="18. Understands when you tell them to do something">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="partB-q18UnderstandsInstructions"
          value="yes"
          bind:group={s.q18UnderstandsInstructions}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="partB-q18UnderstandsInstructions"
          value="no"
          bind:group={s.q18UnderstandsInstructions}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="19. Looks at your face to check your reaction when something new happens">
    <RadioGroup label="19. Looks at your face to check your reaction when something new happens">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="partB-q19ChecksFaceWhenNew"
          value="yes"
          bind:group={s.q19ChecksFaceWhenNew}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="partB-q19ChecksFaceWhenNew"
          value="no"
          bind:group={s.q19ChecksFaceWhenNew}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="20. Likes movement activities (bouncing, swinging)">
    <RadioGroup label="20. Likes movement activities (bouncing, swinging)">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="partB-q20LikesMovement"
          value="yes"
          bind:group={s.q20LikesMovement}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="partB-q20LikesMovement"
          value="no"
          bind:group={s.q20LikesMovement}
        />
        No
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
