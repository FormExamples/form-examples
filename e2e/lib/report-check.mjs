// The wizard can fill additional required inputs before submitting. Keep
// the resulting visible report paired with the unedited engine oracle.
import { createHash } from 'node:crypto';

const normalize = (text) => text.trim().replace(/\s+/g, ' ');
const digest = (value) => createHash('sha256').update(value).digest('base64url');

export function reportPin(persona, text) {
  const report = normalize(text);
  return {
    summary: report.slice(0, 160),
    report: digest(report),
    oracle: digest(JSON.stringify(persona.expected ?? null)),
  };
}

export function checkReport(slug, persona, text, refusal, pin) {
  if (!pin) return 'no browser expectation for this persona';
  if (refusal || pin.refusal) {
    if (pin.refusal && refusal && normalize(refusal) === pin.refusal) return;
    return `expected ${pin.refusal ?? 'submission'}, got ${refusal || 'submission'}`;
  }
  if (!text.trim()) return 'no visible report';
  // A direct assertion gives a useful diagnosis for the Apgar regression
  // even when somebody changes the engine fixture and the page together.
  if (slug === 'apgar-score') {
    const { lowestTotal, flaggedIssues } = persona.expected;
    const shown = text.match(/LOWEST TOTAL\s+(?:at most )?(\d+|Incomplete)\b/i)?.[1];
    if (shown !== String(lowestTotal ?? 'Incomplete')) {
      return `expected lowest total ${lowestTotal ?? 'Incomplete'}, got ${shown ?? 'no total'}`;
    }
    const count = text.match(/Flagged issues \((\d+)\)/)?.[1];
    if (Number(count) !== flaggedIssues.length) return `expected ${flaggedIssues.length} flags, got ${count}`;
    for (const flag of flaggedIssues) {
      if (!normalize(text).includes(flag.priority.toUpperCase() + ' ' + flag.category)) {
        return 'missing flag or wrong priority: ' + flag.category;
      }
    }
  }
  if (slug === 'history-and-physical-examination') {
    const shown = text.match(/(\d+)% documented/)?.[1];
    if (shown !== String(persona.expected.completenessPercent)) {
      return `expected ${persona.expected.completenessPercent}% documented, got ${shown}%`;
    }
  }
  const actual = reportPin(persona, text);
  if (actual.oracle !== pin.oracle) return 'engine expectation changed, review the browser result';
  if (actual.report !== pin.report) {
    return `visible grade or report changed. Expected “${pin.summary}…” (${pin.report}), got “${normalize(text)}”`;
  }
}
