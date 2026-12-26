// Redraws a form's sections after an answer, without disturbing the person answering.
//
// Rebuilding every section on every answer lost the keyboard position, and could swallow the
// click that moved to the next question. This replaces only the sections whose content has
// changed, and gives the focus back to the question that had it.

/** The markup each section had when drawn, less its answers, which the page already shows. */
const drawn = new WeakMap();

function markup(section) {
  const copy = section.cloneNode(true);
  for (const control of copy.querySelectorAll('input, textarea, option')) {
    if (control.tagName === 'TEXTAREA') control.textContent = '';
    for (const answer of ['value', 'checked', 'selected']) control.removeAttribute(answer);
  }
  return copy.outerHTML;
}

/** Puts the answers of the newly drawn section into the one on the page. */
function copyAnswers(from, to) {
  const old = to.querySelectorAll('input, select, textarea');
  from.querySelectorAll('input, select, textarea').forEach((control, i) => {
    if (old[i].checked !== control.checked) old[i].checked = control.checked;
    if (old[i].value !== control.value) old[i].value = control.value;
  });
}

/**
 * Draws the sections into the host element.
 * @param {HTMLElement} host
 * @param {HTMLElement[]} sections - every section, newly made from the current answers
 * @param {boolean} fresh - replace them all, as when the answers are cleared or imported
 */
export function drawSections(host, sections, fresh = false) {
  const scrollY = window.scrollY;
  const focused = host.contains(document.activeElement) ? document.activeElement.id : '';
  const old = [...host.children];
  if (fresh || old.length !== sections.length) {
    host.replaceChildren(...sections);
    for (const section of sections) drawn.set(section, markup(section));
  } else {
    sections.forEach((section, i) => {
      const now = markup(section);
      if (drawn.get(old[i]) === now) {
        copyAnswers(section, old[i]);
      } else {
        old[i].replaceWith(section);
        drawn.set(section, now);
      }
    });
  }
  if (focused && document.activeElement?.id !== focused) {
    document.getElementById(focused)?.focus({ preventScroll: true });
  }
  window.scrollTo({ top: scrollY });
}
