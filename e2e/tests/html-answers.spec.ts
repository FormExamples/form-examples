import { expect, test } from '@playwright/test';
import { answerEverything, answers, faults, lostAnswers, nonsense, openAll, spills } from '../lib/answers.js';
import { formSlugs, htmlDir } from '../lib/forms.js';
import { serveDir } from '../lib/server.js';

/**
 * Answer every question of every HTML front end, and check that the form keeps the answers:
 * they show, come back after a reload, and reach the report; and
 * none of it raises an error, prints "NaN", or leaves a page with a serious accessibility fault.
 * tests/svelte-answers.spec.ts does the same for the Svelte front ends.
 */
/** Forms that rightly refuse the answers this test gives. */
const REFUSED: Record<string, RegExp> = {
  // The last answer to each question here is "No".
  'medical-records-release-permission': /acknowledgement requires "Yes"/,
};

for (const slug of formSlugs()) {
  test(`${slug} HTML keeps every answer`, async ({ page }) => {
    test.setTimeout(180_000);
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('dialog', (dialog) => dialog.accept());

    const server = await serveDir(htmlDir(slug));
    try {
      await page.goto(`${server.url}/index.html`, { waitUntil: 'networkidle' });
      const refused = await answerEverything(page);
      expect(errors, 'errors while answering').toEqual([]);
      expect.soft(refused, 'questions that did not keep their answer').toEqual([]);
      expect.soft(await nonsense(page), 'nonsense on the form').toEqual([]);
      expect.soft(await spills(page), 'labels and buttons whose words do not fit').toEqual([]);
      expect.soft(await faults(page), 'accessibility faults on the form').toEqual([]);

      await page.waitForTimeout(700);
      const before = await answers(page);
      await page.reload({ waitUntil: 'networkidle' });
      await openAll(page);
      expect.soft(lostAnswers(before, await answers(page)), 'answers lost on reload').toEqual([]);

      const submit = page.locator('#submit-btn, main button[type="submit"], main button[data-variant="primary"]').filter({ hasNotText: /export/i }).last();
      // The scorecard has no submit button: its result is always on the page.
      if (await submit.count()) {
        const blank = await page.locator('main').innerText();
        await submit.click();
        await expect
          .poll(async () => (await page.locator('main').innerText()) !== blank, { message: 'submitting shows something' })
          .toBe(true);
        const problems = await page.locator('.error-summary:visible').allInnerTexts();
        const expected = REFUSED[slug];
        if (expected) expect(problems.join()).toMatch(expected);
        else expect.soft(problems, 'submitting is refused').toEqual([]);
        expect(errors, 'errors in the report').toEqual([]);
        expect.soft(await nonsense(page), 'nonsense in the report').toEqual([]);
        expect.soft(await faults(page), 'accessibility faults in the report').toEqual([]);
      }
      expect(errors).toEqual([]);
    } finally {
      await server.stop();
    }
  });
}
