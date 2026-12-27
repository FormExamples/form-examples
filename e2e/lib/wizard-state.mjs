import adapters from '../../bin/lib/parity-adapters.js';

// H&P personas are flat grader inputs. Its two wizards share the same
// section layout, so the existing parity adapter reverses flatten().
export function wizardState(slug, state) {
  return slug === 'history-and-physical-examination' ? adapters[slug].state(state) : state;
}

// Genetic Assessment reloads after replacing its draft. Wait for the new
// document before touching its controls or requesting a download.
export async function setWizardState(page, slug, state) {
  const reload = slug === 'genetic-assessment' ? page.waitForEvent('load') : null;
  await page.evaluate((value) => window.__FORM_STATE__.setState(value), wizardState(slug, state));
  if (reload) await reload;
}
