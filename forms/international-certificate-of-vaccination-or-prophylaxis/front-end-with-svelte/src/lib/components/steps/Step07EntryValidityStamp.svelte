<script lang="ts">
  import { certificateStore } from '#lib/stores/certificate.svelte.js';
  import Fieldset from '#lib/components/ui/Fieldset.svelte';
  const c = $derived(certificateStore.data);
</script>

<Fieldset
  legend="Vaccination entry — validity & stamp"
  description="Yellow fever validity starts 10 days after vaccination and is lifetime (IHR Annex 7). Any other disease needs an end date."
>
  <div class="field">
    <label class="label" for="validityStart">Validity starts on</label>
    <input id="validityStart" type="date" class="date-input" bind:value={c.entryValidityStartsOn} />
  </div>
  <div class="field">
    <label class="label" for="validityEnd">Validity ends on</label>
    <input id="validityEnd" type="date" class="date-input" bind:value={c.entryValidityEndsOn} />
  </div>
  <div class="field">
    <label class="label" for="lifetime">
      Validity is lifetime (yellow fever per 2016 IHR amendment)
    </label>
    <select id="lifetime" class="select" bind:value={c.entryValidityIsLifetime}>
      <option value="">Select…</option><option value="no">No</option><option value="yes">
        Yes
      </option>
    </select>
  </div>
  <div class="field">
    <label class="label" for="stampImage">Centre stamp image (data URL)</label>
    <input id="stampImage" class="text-input" bind:value={c.entryCentreStampImage} />
  </div>
  <div class="field">
    <label class="label" for="stampApplied">Centre stamp applied</label>
    <select id="stampApplied" class="select" bind:value={c.entryCentreStampApplied}>
      <option value="">Select…</option><option value="no">No</option><option value="yes">
        Yes
      </option>
    </select>
  </div>
</Fieldset>
