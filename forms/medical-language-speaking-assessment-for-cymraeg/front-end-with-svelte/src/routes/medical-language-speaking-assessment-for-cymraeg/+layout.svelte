<script lang="ts">
  import '../../app.css';
  import { page } from '$app/state';
  import ThemePicker from '@lilydesignsystem/svelte-theme-picker';
  import LocalePicker from '@lilydesignsystem/svelte-locale-picker';
  import TextSizePicker from '@lilydesignsystem/svelte-text-size-picker';
  import SharePicker from '@lilydesignsystem/svelte-share-picker';
  import {
    THEME_LABELS,
    THEME_OPTIONS,
    THEME_STORAGE_KEY,
    DEFAULT_THEME
  } from '#lib/config/themes.js';
  import {
    TEXT_SIZE_OPTIONS,
    TEXT_SIZE_STORAGE_KEY,
    DEFAULT_TEXT_SIZE
  } from '#lib/config/text-sizes.js';
  import { locale, LOCALE_OPTIONS } from '#lib/i18n/locale.svelte.js';
  const t = locale.t;
  let { children } = $props();

  const plural = 'medical-language-speaking-assessments-for-cymraeg';
  // Locale-aware document/app title (kept in sync with the active UI language).
  const title = $derived(t('appTitle'));
  // Local mirror of the store locale so LocalePicker binds a plain string; the
  // effect narrows and pushes the choice back into the shared locale store,
  // which remains the sole authority over <html lang> (its own BCP-47 mapping,
  // e.g. 'en' -> 'en-GB') and message lookup via t(). LocalePicker's own
  // lang/dir/storage management is redirected onto a detached decoy element
  // so it never touches the real <html> tag and fights the store's effect.
  let localeValue = $state(locale.current as string);
  $effect(() => {
    locale.set(localeValue);
  });

  const localeDecoyTarget =
    typeof document !== 'undefined' ? document.createElement('div') : undefined;
  const navClass = (href: string) =>
    page.url.pathname === href
      ? 'rounded-md px-3 py-2 text-sm font-semibold text-primary bg-primary/10'
      : 'rounded-md px-3 py-2 text-sm font-medium text-base-content/70 hover:bg-base-200';

  // ThemePicker manages <link>/data-theme/localStorage itself.
  const themeValues = THEME_OPTIONS.map((o) => o.value);
  const themeLabels = THEME_LABELS;
  const localeValues = LOCALE_OPTIONS.map((opt) => opt.value);
  const localeLabels = Object.fromEntries(LOCALE_OPTIONS.map((opt) => [opt.value, opt.label]));
  const textSizeValues = TEXT_SIZE_OPTIONS.map((o) => o.value);
  const textSizeLabels = Object.fromEntries(TEXT_SIZE_OPTIONS.map((o) => [o.value, o.label]));
  import RangeGuard from '#lib/components/ui/RangeGuard.svelte';
</script>

<svelte:head>
  <title>{title}</title>
</svelte:head>

<div class="min-h-screen bg-base-200 text-base-content">
  <nav class="border-b border-base-300 bg-base-100 shadow-sm no-print">
    <div class="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
      <a
        href="/medical-language-speaking-assessment-for-cymraeg/"
        class="text-lg font-bold text-base-content"
      >
        {t('brand')}
      </a>
      <div class="flex items-center gap-1">
        <a href="/medical-language-speaking-assessment-for-cymraeg/" class={navClass('/')}>
          {t('navWelcome')}
        </a>
        <a
          href={`/medical-language-speaking-assessment-for-cymraeg/${plural}/new`}
          class={navClass(`/medical-language-speaking-assessment-for-cymraeg/${plural}/new`)}
        >
          {t('navNewAssessment')}
        </a>
        <a
          href={`/medical-language-speaking-assessment-for-cymraeg/${plural}`}
          class={navClass(`/medical-language-speaking-assessment-for-cymraeg/${plural}`)}
        >
          {t('navDashboard')}
        </a>
        <LocalePicker
          label={t('localeLabel')}
          class="ml-2"
          locales={localeValues}
          {localeLabels}
          bind:value={localeValue}
          target={localeDecoyTarget}
        />
        <ThemePicker
          label={t('themeLabel')}
          class="ml-2"
          themesUrl="/themes/"
          themes={themeValues}
          {themeLabels}
          defaultValue={DEFAULT_THEME}
          storageKey={THEME_STORAGE_KEY}
        />
        <TextSizePicker
          label={t('textSizeLabel')}
          class="ml-2"
          sizes={textSizeValues}
          sizeLabels={textSizeLabels}
          defaultValue={DEFAULT_TEXT_SIZE}
          storageKey={TEXT_SIZE_STORAGE_KEY}
        />
        <SharePicker
          label={t('shareLabel')}
          class="ml-2"
          copyLabel={t('copyLinkLabel')}
          copiedLabel={t('linkCopiedLabel')}
          copyFailedLabel={t('copyFailedLabel')}
        />
      </div>
    </div>
  </nav>

  <aside
    aria-label="Important notice"
    class="border-b-4 border-warning bg-base-100 px-4 py-2 text-center text-sm text-base-content"
  >
    <strong>Example only. Not for clinical or official use.</strong>
    Results have not been validated. Do not use them to make decisions, and do not enter real patient
    or personal data.
  </aside>

  <RangeGuard />
  {@render children()}
</div>
