<script lang="ts">
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import { store } from '#lib/stores/card.svelte.js';
</script>

<Fieldset legend="6. Patient communication">
  <fieldset class="radio-group" aria-label="Consent to reminders">
    <span class="label">Consent to reminders</span>
    <label>
      <input
        type="radio"
        class="radio-input"
        name="communication-consentToReminders"
        bind:group={store.data.communication.consentToReminders}
        value="yes"
      /> Yes
    </label>
    <label>
      <input
        type="radio"
        class="radio-input"
        name="communication-consentToReminders"
        bind:group={store.data.communication.consentToReminders}
        value="no"
      /> No
    </label>
  </fieldset>

  <div class="field">
    <label class="label" for="communication-notes">Communication notes</label>
    <textarea
      id="communication-notes"
      class="text-area-input"
      rows="3"
      placeholder="Preferred times to contact, language and interpreter needs, accessibility (BSL, large print, easy read)."
      bind:value={store.data.communication.communicationNotes}></textarea>
  </div>
</Fieldset>
