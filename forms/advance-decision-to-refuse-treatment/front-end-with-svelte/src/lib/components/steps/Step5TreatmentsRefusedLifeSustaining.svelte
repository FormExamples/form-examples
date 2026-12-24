<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import { RadioGroup, TextAreaInput } from '@lilydesignsystem/svelte-headless';

  import { assessment } from '#lib/stores/assessment.svelte.js';

  const ls = $state(assessment.data.treatmentsRefusedLifeSustaining);
  const yesNo = [
    { value: 'yes', label: 'Yes - Refuse' },
    { value: 'no', label: 'No - Do not refuse' }
  ];
  const yesNoLifeRisk = [
    { value: 'yes', label: 'Yes - even if my life is at risk' },
    { value: 'no', label: 'No' }
  ];

  function addOther() {
    ls.otherLifeSustaining = [
      ...ls.otherLifeSustaining,
      { treatment: '', refused: 'yes', evenIfLifeAtRisk: '', specification: '' }
    ];
  }

  function removeOther(index: number) {
    ls.otherLifeSustaining = ls.otherLifeSustaining.filter((_, i) => i !== index);
  }
</script>

<Fieldset legend="Treatments Refused - Life-Sustaining">
  <p class="hint">Refusal of life-sustaining treatment has additional legal requirements</p>
  <div class="mb-4 rounded-lg border border-error/40 bg-error/10 p-4 text-sm text-error">
    <p class="font-bold">IMPORTANT LEGAL REQUIREMENT</p>
    <p class="mt-1">
      Under the Mental Capacity Act 2005, for an ADRT to be legally valid for life-sustaining
      treatment, you <strong>MUST</strong>:
    </p>
    <ul class="mt-2 list-disc space-y-1 pl-5">
      <li>Explicitly state that the refusal applies <strong>"even if life is at risk"</strong></li>
      <li>The ADRT must be <strong>in writing</strong></li>
      <li>It must be <strong>signed</strong> by you</li>
      <li>Your signature must be <strong>witnessed</strong></li>
    </ul>
    <p class="mt-2">
      Without these requirements, the ADRT will NOT be legally binding for life-sustaining
      treatment.
    </p>
  </div>

  <div class="space-y-6">
    <div class="rounded-lg border-2 border-error/40 p-4">
      <Field label="Cardiopulmonary Resuscitation (CPR)">
        <RadioGroup label="Cardiopulmonary Resuscitation (CPR)">
          {#each yesNo as opt (opt.value)}<label>
              <input
                type="radio"
                class="radio-input"
                name="cpr"
                value={opt.value}
                bind:group={ls.cpr.refused}
              />
              {opt.label}
            </label>{/each}
        </RadioGroup>
      </Field>
      {#if ls.cpr.refused === 'yes'}
        <div class="ml-4 mt-2 rounded border border-error/30 bg-error/10 p-3">
          <Field
            label="I confirm this refusal applies even if my life is at risk as a result"
            required
          >
            <RadioGroup
              label="I confirm this refusal applies even if my life is at risk as a result"
            >
              {#each yesNoLifeRisk as opt (opt.value)}<label>
                  <input
                    type="radio"
                    class="radio-input"
                    name="cprLifeRisk"
                    value={opt.value}
                    bind:group={ls.cpr.evenIfLifeAtRisk}
                    required
                  />
                  {opt.label}
                </label>{/each}
            </RadioGroup>
          </Field>
        </div>
        <Field label="Specification" inputId="cprSpec">
          <TextAreaInput
            autoResize
            id="cprSpec"
            label="Specification"
            placeholder="Any specific conditions or details about your CPR refusal"
            bind:value={ls.cpr.specification}
          />
        </Field>
      {/if}
    </div>

    <div class="rounded-lg border-2 border-error/40 p-4">
      <Field label="Mechanical Ventilation (life support machine)">
        <RadioGroup label="Mechanical Ventilation (life support machine)">
          {#each yesNo as opt (opt.value)}<label>
              <input
                type="radio"
                class="radio-input"
                name="mechVent"
                value={opt.value}
                bind:group={ls.mechanicalVentilation.refused}
              />
              {opt.label}
            </label>{/each}
        </RadioGroup>
      </Field>
      {#if ls.mechanicalVentilation.refused === 'yes'}
        <div class="ml-4 mt-2 rounded border border-error/30 bg-error/10 p-3">
          <Field
            label="I confirm this refusal applies even if my life is at risk as a result"
            required
          >
            <RadioGroup
              label="I confirm this refusal applies even if my life is at risk as a result"
            >
              {#each yesNoLifeRisk as opt (opt.value)}<label>
                  <input
                    type="radio"
                    class="radio-input"
                    name="mechVentLifeRisk"
                    value={opt.value}
                    bind:group={ls.mechanicalVentilation.evenIfLifeAtRisk}
                    required
                  />
                  {opt.label}
                </label>{/each}
            </RadioGroup>
          </Field>
        </div>
        <Field label="Specification" inputId="mechVentSpec">
          <TextAreaInput
            autoResize
            id="mechVentSpec"
            label="Specification"
            placeholder="Any specific conditions or details"
            bind:value={ls.mechanicalVentilation.specification}
          />
        </Field>
      {/if}
    </div>

    <div class="rounded-lg border-2 border-error/40 p-4">
      <Field label="Artificial Nutrition and Hydration (including tube feeding and IV nutrition)">
        <RadioGroup
          label="Artificial Nutrition and Hydration (including tube feeding and IV nutrition)"
        >
          {#each yesNo as opt (opt.value)}<label>
              <input
                type="radio"
                class="radio-input"
                name="anh"
                value={opt.value}
                bind:group={ls.artificialNutritionHydration.refused}
              />
              {opt.label}
            </label>{/each}
        </RadioGroup>
      </Field>
      {#if ls.artificialNutritionHydration.refused === 'yes'}
        <div class="ml-4 mt-2 rounded border border-error/30 bg-error/10 p-3">
          <Field
            label="I confirm this refusal applies even if my life is at risk as a result"
            required
          >
            <RadioGroup
              label="I confirm this refusal applies even if my life is at risk as a result"
            >
              {#each yesNoLifeRisk as opt (opt.value)}<label>
                  <input
                    type="radio"
                    class="radio-input"
                    name="anhLifeRisk"
                    value={opt.value}
                    bind:group={ls.artificialNutritionHydration.evenIfLifeAtRisk}
                    required
                  />
                  {opt.label}
                </label>{/each}
            </RadioGroup>
          </Field>
        </div>
        <Field label="Specification" inputId="anhSpec">
          <TextAreaInput
            autoResize
            id="anhSpec"
            label="Specification"
            placeholder="Any specific conditions or details"
            bind:value={ls.artificialNutritionHydration.specification}
          />
        </Field>
      {/if}
    </div>
  </div>

  <!-- Other life-sustaining treatments -->
  <div class="mt-6">
    <h3 class="mb-3 text-sm font-semibold text-base-content/80">
      Other Life-Sustaining Treatments to Refuse
    </h3>
    {#each ls.otherLifeSustaining as other, i (i)}
      <div class="mb-3 rounded-lg border-2 border-error/40 bg-error/10 p-3">
        <div class="flex items-start justify-between">
          <div class="flex-1">
            <input
              type="text"
              placeholder="Life-sustaining treatment name"
              aria-label={`Other life-sustaining treatment ${i + 1}: name`}
              bind:value={other.treatment}
              class="mb-2 w-full rounded border border-base-300 px-2 py-1.5 text-sm focus:border-primary focus:outline-none"
            />
            <Field label="This refusal applies even if my life is at risk">
              <RadioGroup label="This refusal applies even if my life is at risk">
                {#each yesNoLifeRisk as opt (opt.value)}<label>
                    <input
                      type="radio"
                      class="radio-input"
                      name="otherLSLifeRisk-{i}"
                      value={opt.value}
                      bind:group={other.evenIfLifeAtRisk}
                    />
                    {opt.label}
                  </label>{/each}
              </RadioGroup>
            </Field>
            <textarea
              placeholder="Specification"
              aria-label={`Other life-sustaining treatment ${i + 1}: specification`}
              bind:value={other.specification}
              rows={2}
              class="w-full rounded border border-base-300 px-2 py-1.5 text-sm focus:border-primary focus:outline-none"
            ></textarea>
          </div>
          <button
            type="button"
            onclick={() => removeOther(i)}
            class="ml-2 text-error hover:text-error"
            aria-label="Remove treatment"
          >
            &times;
          </button>
        </div>
      </div>
    {/each}
    <button
      type="button"
      onclick={addOther}
      class="rounded-lg border-2 border-dashed border-error/40 px-4 py-2 text-sm text-error transition-colors hover:border-error hover:text-error"
    >
      + Add Another Life-Sustaining Treatment
    </button>
  </div>
</Fieldset>
