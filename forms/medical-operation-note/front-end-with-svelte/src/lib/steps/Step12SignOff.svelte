<script lang="ts">
  import { store } from '#lib/state.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { TextAreaInput, TextInput } from '@lilydesignsystem/svelte-headless';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import FlagBanner from '#lib/components/ui/FlagBanner.svelte';
  import {
    bloodLossBandLabel,
    clavienDindoLabel,
    compositeRiskText,
    countsLabel
  } from '#lib/engine/utils.js';

  const r = $derived(store.result);
</script>

<Fieldset legend="Step 12 — Summary, grade and sign-off">
  <div class="summary-box">
    <p>
      <strong>Composite operative risk (computed):</strong>
      {compositeRiskText(r.computedCompositeRisk, r.provisional)}
    </p>
    {#if r.surgeonOverride}<p>
        <strong>Surgeon override:</strong>
        {compositeRiskText(r.compositeRisk, false)}
      </p>{/if}
    <p><strong>Clavien–Dindo:</strong> {clavienDindoLabel(r.clavienDindoGrade)}</p>
    <p><strong>Blood-loss band:</strong> {bloodLossBandLabel(r.bloodLossBand)}</p>
    <p><strong>Counts:</strong> {countsLabel(r.countsAgreed)}</p>
    <p><strong>ASA Physical Status:</strong> {r.asaPhysicalStatus ?? 'Not recorded'}</p>
    {#if r.missingItems.length > 0}<p>
        <strong>Not answered:</strong>
        {r.missingItems.join(', ')}
      </p>{/if}
  </div>
  <FlagBanner flags={r.additionalFlags} risk={r.compositeRisk} provisional={r.provisional} />
  {#if r.firedRules.length > 0}<details class="fired-rules">
      <summary>Fired rules ({r.firedRules.length})</summary>
      <ul>
        {#each r.firedRules as f (f.ruleId)}<li>
            <code>{f.ruleId}</code> [{f.instrument}] — {f.description}
          </li>{/each}
      </ul>
    </details>{/if}
  <div class="field-grid">
    <Field label="ASA Physical Status (carry-over from pre-op)">
      <select
        class="select"
        aria-label="ASA Physical Status (carry-over from pre-op)"
        bind:value={store.data.summary.asaPhysicalStatus}
      >
        <option value={null}>—</option><option value={1}>ASA I — Healthy</option><option value={2}>
          ASA II — Mild systemic disease
        </option><option value={3}>ASA III — Severe systemic disease</option><option value={4}>
          ASA IV — Severe disease, constant threat to life
        </option><option value={5}>ASA V — Moribund</option><option value={6}>
          ASA VI — Declared brain-dead
        </option>
      </select>
    </Field>
  </div>
  <h3 class="step-subhead">Surgeon override (optional)</h3>
  <div class="field-grid">
    <Field label="Override composite risk grade">
      <Select
        label="Override composite risk grade"
        bind:value={store.data.summary.surgeonOverrideGrade}
      >
        <option value="">—</option><option value="routine">Routine</option><option
          value="complicated"
        >
          Complicated
        </option><option value="high-risk">High-risk</option><option value="critical">
          Critical
        </option>
      </Select>
    </Field>
    <Field
      label="Override reason (required when overriding)"
      class="field-span-2"
      inputId="step-12-surgeon-override-reason"
      error={store.errors['step-12-surgeon-override-reason']}
    >
      <TextAreaInput
        autoResize
        id="step-12-surgeon-override-reason"
        label="Override reason (required when overriding)"
        rows={2}
        bind:value={store.data.summary.surgeonOverrideReason}
        aria-invalid={store.errors['step-12-surgeon-override-reason'] ? 'true' : undefined}
      />
    </Field>
  </div>
  <h3 class="step-subhead">Attestation</h3>
  <div class="field-grid">
    <Field label="Final attestation" class="field-span-2">
      <TextAreaInput
        autoResize
        label="Final attestation"
        rows={3}
        bind:value={store.data.summary.finalAttestation}
      />
    </Field>
    <Field
      label="Electronic signature (typed full name)"
      inputId="step-12-electronic-signature"
      error={store.errors['step-12-electronic-signature']}
    >
      <TextInput
        id="step-12-electronic-signature"
        label="Electronic signature (typed full name)"
        bind:value={store.data.summary.electronicSignature}
        aria-invalid={store.errors['step-12-electronic-signature'] ? 'true' : undefined}
      />
    </Field>
    <Field label="Dictation timestamp">
      <input
        class="text-input"
        type="datetime-local"
        aria-label="Dictation timestamp"
        bind:value={store.data.summary.dictationTimestamp}
      />
    </Field>
  </div>
  <p class="signoff-note">
    By signing, the lead surgeon attests that the operation note above is a true contemporaneous
    record of the procedure performed and that the post-operative plan has been communicated to the
    recovery and ward teams.
  </p>
</Fieldset>
