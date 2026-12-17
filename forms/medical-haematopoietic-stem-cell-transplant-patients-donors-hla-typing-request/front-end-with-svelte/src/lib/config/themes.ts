// The full Lily Design System theme catalogue, vendored as standalone
// stylesheets under `static/themes/<value>.css`. Each file is loaded one at a
// time via a swappable <link> in the root layout (standalone Lily theme files
// are designed to be the sole theme stylesheet, so they cannot be combined).
//
// The theme set itself comes from `@lilydesignsystem/svelte-picker-bar`'s own
// `DEFAULT_THEMES` -- every Lily default theme -- rather than a hand-maintained
// local list, so it can never drift from upstream. The theme picker sorts them
// by the name shown, and PickerBar names them from Lily's own
// `DEFAULT_THEME_LABELS` except where `THEME_LABELS` below names one itself.

import { DEFAULT_THEMES } from '@lilydesignsystem/svelte-picker-bar';

/** A selectable theme: the stylesheet basename and a human-readable label. */
export interface ThemeOption {
  value: string;
  label: string;
}

/** Friendly labels for the long, fully-qualified design-system theme names. */
const LABEL_OVERRIDES: Record<string, string> = {
  'adobe-spectrum': 'Adobe Spectrum',
  'mozilla-protocol': 'Mozilla Protocol',
  'united-kingdom-government-digital-service': 'UK · Government Digital Service',
  'united-kingdom-national-health-service-england-for-patients': 'UK · NHS England — Patients',
  'united-kingdom-national-health-service-england-for-practitioners':
    'UK · NHS England — Practitioners',
  'united-kingdom-national-health-service-scotland-for-patients': 'UK · NHS Scotland — Patients',
  'united-kingdom-national-health-service-scotland-for-practitioners':
    'UK · NHS Scotland — Practitioners',
  'united-kingdom-national-health-service-wales-for-patients': 'UK · NHS Wales — Patients',
  'united-kingdom-national-health-service-wales-for-practitioners':
    'UK · NHS Wales — Practitioners',
  'united-kingdom-national-health-service-wales-dhcw-design-system': 'UK · NHS Wales DHCW — Light',
  'united-kingdom-national-health-service-wales-dhcw-design-system-dark':
    'UK · NHS Wales DHCW — Dark',
  'united-states-web-design-system': 'US · Web Design System'
};

/** Title-case a hyphenated single-word theme name (e.g. `cyberpunk` → `Cyberpunk`). */
function titleCase(value: string): string {
  return value
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

/**
 * The theme names this repo sets itself, for PickerBar's `themeProps.themeLabels`. A label
 * passed for a theme replaces Lily's own, so only these go; PickerBar names the rest from
 * `DEFAULT_THEME_LABELS` ("IBM Carbon", "Light High-Contrast", …).
 */
export const THEME_LABELS: Record<string, string> = LABEL_OVERRIDES;

/** Every Lily default theme, in catalogue order. */
export const THEME_OPTIONS: ThemeOption[] = DEFAULT_THEMES.map((value) => ({
  value,
  label: LABEL_OVERRIDES[value] ?? titleCase(value)
}));

/** The gold-standard default theme: the Lily Design System light theme. */
export const DEFAULT_THEME = 'light';

/** localStorage key for the persisted theme selection. */
export const THEME_STORAGE_KEY =
  'medical-haematopoietic-stem-cell-transplant-patients-donors-hla-typing-request.theme.v1';
