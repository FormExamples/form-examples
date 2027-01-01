// Refuses to grade a number outside its own min/max, so a value typed in the
// wrong unit is not scored as if it were real. Installed, and kept identical
// across forms, by bin/form-number-range-guard. It listens in the capture phase,
// so it runs before the page's own submit handler.

// The buttons that grade, check or export a form's answers.
const GRADING_BUTTONS = '#submit-btn, #grade-button, #validate-button, #export-button';

function outOfRange() {
  return [...document.querySelectorAll('input[type="number"]')].filter(
    (el) =>
      !el.disabled &&
      !el.closest('[hidden]') &&
      (el.validity.rangeUnderflow || el.validity.rangeOverflow)
  );
}

function describe(el) {
  const label = (el.labels?.[0]?.textContent || el.getAttribute('aria-label') || el.name || el.id)
    .trim()
    .replace(/\s+/g, ' ');
  const range =
    el.min !== '' && el.max !== ''
      ? `from ${el.min} to ${el.max}`
      : el.min !== ''
        ? `at least ${el.min}`
        : `at most ${el.max}`;
  return `${label}: ${el.value} is not accepted. Enter a number ${range}, and check its unit.`;
}

function summaryBox(button) {
  let box = document.getElementById('error-summary');
  if (!box) {
    box = document.createElement('div');
    box.id = 'error-summary';
    box.className = 'error-summary';
    box.setAttribute('role', 'alert');
    button.before(box);
  }
  return box;
}

function show(box, problems) {
  const heading = document.createElement('h2');
  heading.textContent = 'Please fix the following before submitting';
  const list = document.createElement('ul');
  for (const el of problems) {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = `#${el.id}`;
    link.textContent = describe(el);
    item.append(link);
    list.append(item);
  }
  box.replaceChildren(heading, list);
  box.dataset.range = 'true';
  box.hidden = false;
  box.scrollIntoView({ behavior: 'smooth' });
}

function onClick(event) {
  const button = event.target.closest?.(GRADING_BUTTONS);
  if (!button) return;
  const report = document.getElementById('report');
  const box = document.getElementById('error-summary');
  // Undo what an earlier refusal did; the page's own checks run after this.
  if (report?.dataset.range) {
    delete report.dataset.range;
    report.hidden = false;
  }
  if (box?.dataset.range) {
    delete box.dataset.range;
    box.replaceChildren();
    box.hidden = true;
  }
  const problems = outOfRange();
  if (problems.length === 0) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  // An earlier report no longer matches the answers.
  if (report && !report.hidden) {
    report.dataset.range = 'true';
    report.hidden = true;
  }
  show(summaryBox(button), problems);
}

if (typeof document !== 'undefined') document.addEventListener('click', onClick, true);
