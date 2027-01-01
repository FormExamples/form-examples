<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.cci;
</script>

<Fieldset legend="Step 3 of 4 — Age &amp; comorbidity tiers">
  <p class="hint">
    Select the highest applicable mutually exclusive tier for diabetes, liver disease, and
    malignancy.
  </p>

  <Field label="Age band" inputId="cci-ageBand">
    <Select id="cci-ageBand" label="Age band" bind:value={s.ageBand}>
      <option value="">— Select —</option>
      <option value="under-50">&lt; 50 years (0)</option>
      <option value="50-59">50–59 years (+1)</option>
      <option value="60-69">60–69 years (+2)</option>
      <option value="70-79">70–79 years (+3)</option>
      <option value="80-plus">&gt;= 80 years (+4)</option>
    </Select>
  </Field>

  <Field label="MI, CHF, or peripheral vascular disease (count)" inputId="cci-miOrChfOrPvd">
    <Select
      id="cci-miOrChfOrPvd"
      label="MI, CHF, or peripheral vascular disease (count)"
      bind:value={s.miOrChfOrPvd}
    >
      <option value="">— Select —</option>
      <option value="0">None (0)</option>
      <option value="1">1 condition (+1)</option>
      <option value="2">2 conditions (+2)</option>
      <option value="3">All 3 conditions (+3)</option>
    </Select>
  </Field>

  <Field
    label="CVA/TIA, dementia, COPD, CTD, or peptic ulcer (count)"
    inputId="cci-cvaDementiaCopd"
  >
    <Select
      id="cci-cvaDementiaCopd"
      label="CVA/TIA, dementia, COPD, CTD, or peptic ulcer (count)"
      bind:value={s.cvaDementiaCopd}
    >
      <option value="">— Select —</option>
      <option value="0">None (0)</option>
      <option value="1">1 condition (+1)</option>
      <option value="2">2 conditions (+2)</option>
      <option value="3-plus">3 conditions (+3)</option>
      <option value="4">4 conditions (+4)</option>
      <option value="5">All 5 conditions (+5)</option>
    </Select>
  </Field>

  <Field label="Diabetes mellitus">
    <RadioGroup label="Diabetes mellitus">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="cci-diabetesTier"
          value="none"
          bind:group={s.diabetesTier}
        />
        None (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="cci-diabetesTier"
          value="uncomplicated"
          bind:group={s.diabetesTier}
        />
        Uncomplicated (+1)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="cci-diabetesTier"
          value="end-organ-damage"
          bind:group={s.diabetesTier}
        />
        With end-organ damage (+2)
      </label>
    </RadioGroup>
  </Field>

  <Field label="Liver disease">
    <RadioGroup label="Liver disease">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="cci-liverTier"
          value="none"
          bind:group={s.liverTier}
        />
        None (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="cci-liverTier"
          value="mild"
          bind:group={s.liverTier}
        />
        Mild (+1)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="cci-liverTier"
          value="moderate-severe"
          bind:group={s.liverTier}
        />
        Moderate-to-severe (+3)
      </label>
    </RadioGroup>
  </Field>

  <Field label="Moderate-to-severe CKD">
    <RadioGroup label="Moderate-to-severe CKD">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="cci-renalDisease"
          value="no"
          bind:group={s.renalDisease}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="cci-renalDisease"
          value="yes"
          bind:group={s.renalDisease}
        />
        Yes (+2)
      </label>
    </RadioGroup>
  </Field>

  <Field label="Hemiplegia / paraplegia">
    <RadioGroup label="Hemiplegia / paraplegia">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="cci-hemiplegia"
          value="no"
          bind:group={s.hemiplegia}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="cci-hemiplegia"
          value="yes"
          bind:group={s.hemiplegia}
        />
        Yes (+2)
      </label>
    </RadioGroup>
  </Field>

  <Field label="Malignancy">
    <RadioGroup label="Malignancy">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="cci-malignancyTier"
          value="none"
          bind:group={s.malignancyTier}
        />
        None (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="cci-malignancyTier"
          value="localized-or-haem"
          bind:group={s.malignancyTier}
        />
        Localized solid tumour / leukaemia / lymphoma (+2)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="cci-malignancyTier"
          value="metastatic"
          bind:group={s.malignancyTier}
        />
        Metastatic solid tumour (+6)
      </label>
    </RadioGroup>
  </Field>

  <Field label="AIDS">
    <RadioGroup label="AIDS">
      <label>
        <input type="radio" class="radio-input" name="cci-aids" value="no" bind:group={s.aids} />
        No (0)
      </label>
      <label>
        <input type="radio" class="radio-input" name="cci-aids" value="yes" bind:group={s.aids} />
        Yes (+6)
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
