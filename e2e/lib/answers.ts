import AxeBuilder from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';

// Answers every question on a page, as a person would. Shared by svelte-answers and html-answers.

/** Every control a question can have. */
export const CONTROLS = 'main select, main input, main textarea, main button[role="radio"]';

/**
 * Answers each control not answered yet, and returns the ones that did not keep the answer or
 * lost the keyboard position. An answer can reveal, remove or rebuild other questions, so it
 * looks for the next control afresh each time. Runs in the page: a trip there and back for
 * every question would take several times as long.
 */
const answerAll = (page: Page, within = CONTROLS): Promise<string[]> =>
  page.evaluate(async (selector) => {
    const refused: string[] = [];
    // A control is known by its id, or a radio button by its name and value, so that it is not
    // answered twice when the page is rebuilt; failing those, by the element itself.
    const keyOf = (e: HTMLInputElement) =>
      e.id || (e.type === 'radio' && e.name ? `${e.name}=${e.value}` : '') || e;
    const w = window as unknown as { answered?: Set<unknown> };
    const inDialog = selector.includes('dialog');
    const done = inDialog ? new Set<unknown>() : (w.answered ??= new Set());

    const isShown = (e: Element) => e.getClientRects().length > 0;
    const isOpen = (e: HTMLInputElement) =>
      !['file', 'hidden', 'submit', 'reset'].includes(e.type) && !e.disabled && !e.readOnly && isShown(e);
    const isTicked = (e: HTMLInputElement) => e.type === 'radio' || e.type === 'checkbox';
    const labelOf = (e: HTMLInputElement) =>
      (e.labels?.[0]?.innerText || e.getAttribute('aria-label') || e.id || e.name).trim();
    /** Time for the page to redraw. */
    const settle = () => new Promise((later) => setTimeout(later));

    /** A plausible answer to a typed question. */
    function answerTo(e: HTMLInputElement): string {
      const label = labelOf(e);
      if (e.type === 'date') return /birth/i.test(label) ? '1960-06-15' : '2026-06-15';
      if (e.type === 'time') return '10:30';
      if (e.type === 'datetime-local') return '2026-06-15T10:30';
      if (e.type === 'month') return '2026-06';
      if (e.type === 'email') return 'someone@example.com';
      if (e.type === 'tel') return '01632960001';
      if (e.type === 'url') return 'https://example.com';
      if (e.type === 'number' || e.type === 'range') {
        const low = e.min === '' ? 0 : Number(e.min);
        const high = e.max === '' ? low + 10 : Number(e.max);
        const unit = !e.step || e.step === 'any' ? 1 : Number(e.step);
        return String(Number((low + Math.round((high - low) / 2 / unit) * unit).toFixed(4)));
      }
      if (/\bNHS\b.*\bnumber\b/i.test(label)) return '9434765919';
      if (/numeric|decimal/.test(e.inputMode)) return /year/i.test(label) ? '2000' : '5';
      return 'Test answer'.slice(0, e.maxLength > 0 ? e.maxLength : undefined);
    }

    const valueOf = (e: HTMLInputElement) =>
      e.tagName === 'BUTTON' ? e.ariaChecked === 'true' : isTicked(e) ? e.checked : e.value;

    for (let count = 0; count < 3000; count += 1) {
      const e = [...document.querySelectorAll<HTMLInputElement>(selector)].find(
        (el) => !done.has(keyOf(el)) && isOpen(el),
      );
      if (!e) break;
      done.add(keyOf(e));
      const label = labelOf(e);
      let wanted: string | boolean = true;
      e.focus();
      if (e.tagName === 'BUTTON' || isTicked(e)) {
        if (valueOf(e) !== true) e.click();
      } else {
        const options = [...((e as unknown as HTMLSelectElement).options ?? [])];
        wanted = e.tagName === 'SELECT' ? (options.findLast((o) => !o.disabled)?.value ?? '') : answerTo(e);
        e.value = wanted;
        e.dispatchEvent(new Event('input', { bubbles: true }));
        e.dispatchEvent(new Event('change', { bubbles: true }));
      }
      await settle();
      // The same control, if the page was rebuilt around it. A question that went away as it was
      // answered has nothing left to check.
      const now = e.isConnected || !e.id ? e : (document.getElementById(e.id) as HTMLInputElement | null);
      if (!now?.isConnected || !isShown(now)) continue;
      if (valueOf(now) !== wanted) refused.push(`${label}: gave "${wanted}", shows "${valueOf(now)}"`);
      else if (!now.disabled && document.activeElement === document.body) {
        refused.push(`${label}: the keyboard position is lost`);
      }
    }
    return refused;
  }, within);

/** Press each "Add" button, and fill in the editor if one opens. */
async function addRecords(page: Page, copies: number): Promise<void> {
  const add = page.locator('main').getByRole('button', { name: /^(\+ ?)?add\b/i });
  // By place, not by words: several lists may have an "Add medication" button each.
  const lists = Math.min(await add.count(), 40);
  for (let list = 0; list < lists; list += 1) {
    for (let copy = 0; copy < copies; copy += 1) {
      const button = add.nth(list);
      if (!(await button.count())) break;
      const name = await button.innerText();
      if (!(await button.isVisible()) || !(await button.isEnabled())) break;
      await button.click();
      const editor = page.locator('dialog[open]');
      if (await editor.count()) {
        const refused = await answerAll(page, 'dialog[open] select, dialog[open] input, dialog[open] textarea');
        expect.soft(refused, `"${name}" keeps the record fields`).toEqual([]);
        await editor.getByRole('button', { name: 'Done' }).click();
        await expect(editor, `"${name}" accepts a filled-in record`).toHaveCount(0);
      }
    }
  }
}

/** Opens every <details>, whose questions are out of reach while it is closed. */
export const openAll = (page: Page): Promise<void> =>
  page.$$eval('main details', (all) => all.forEach((e) => ((e as HTMLDetailsElement).open = true)));

/** Adds records to every list and answers every question; returns the ones that did not keep it. */
export async function answerEverything(page: Page): Promise<string[]> {
  await openAll(page);
  await addRecords(page, 2);
  const refused = await answerAll(page);
  // Some lists take the record from boxes of their own, which are full only now.
  await addRecords(page, 1);
  return [...refused, ...(await answerAll(page))];
}

/** Every visible answer, as "question=answer". */
export const answers = (page: Page): Promise<string[]> =>
  page.$$eval(CONTROLS, (all) =>
    (all as HTMLInputElement[])
      .filter((e) => e.type !== 'file' && e.getClientRects().length)
      .map((e) => {
        // Not the id: some are made up afresh each time the page opens.
        const name = (e.labels?.[0]?.innerText || e.getAttribute('aria-label') || e.name).trim().split('\n')[0];
        const ticked = e.type === 'radio' || e.type === 'checkbox';
        if (e.tagName === 'BUTTON') return `${e.innerText.trim()}=${e.ariaChecked}`;
        return ticked ? `${name}=${e.value}:${e.checked}` : `${name}=${e.value}`;
      }),
  );

/** Answers in `before` missing from `after`, counting repeated values once each. */
export function lostAnswers(before: string[], after: string[]): string[] {
  // Consume one occurrence per saved answer. Equal values in two rows must
  // survive twice. Extra controls may appear when a draft is restored.
  const remaining = new Map<string, number>();
  for (const answer of after) remaining.set(answer, (remaining.get(answer) ?? 0) + 1);
  return before.filter((answer) => {
    const count = remaining.get(answer) ?? 0;
    if (!count) return true;
    remaining.set(answer, count - 1);
    return false;
  });
}

/** Labels and buttons too small for their own words, which then lie over what is next to them. */
export const spills = (page: Page): Promise<string[]> =>
  page.$$eval('main label, main button', (all) =>
    all
      .filter((e) => e.clientWidth > 1 && (e.scrollWidth > e.clientWidth + 4 || e.scrollHeight > e.clientHeight + 4))
      .map((e) => (e as HTMLElement).innerText.trim().slice(0, 80)),
  );

export async function nonsense(page: Page): Promise<string[]> {
  const text = await page.locator('main').innerText();
  return text.match(/.{0,40}(\bNaN\b|: undefined\b|\bundefined \/|\[object Object\]).{0,40}/g) ?? [];
}

export async function faults(page: Page): Promise<string[]> {
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
  return violations
    .filter((v) => v.impact === 'serious' || v.impact === 'critical')
    .map((v) => `${v.id} (${v.nodes.length}): ${v.nodes[0].html.slice(0, 160)}`);
}
