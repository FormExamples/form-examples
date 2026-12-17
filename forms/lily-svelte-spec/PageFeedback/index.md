# PageFeedback

PageFeedback is a short question asking whether the page was useful, with yes and no buttons, then a thank-you or a follow-up.

**Status:** experimental — added 2026-12-09; not yet exercised with a screen reader.

## Implementation Notes

- Renders a `<section>` with `page-feedback-question` (the consumer's question and the `page-feedback-yes` and `page-feedback-no` buttons in `page-feedback-actions`), `page-feedback-yes-response` and `page-feedback-no-response`
- Answering sets `answer`, calls `onAnswer`, hides the question and shows and focuses the matching response
- Sends nothing: recording the answer, and any follow-up form, are the service's

## Props

- `label`: string (required) -- the region's name, such as "Page feedback"
- `yesLabel`: string (required) -- the yes button's text, such as "Yes"
- `noLabel`: string (required) -- the no button's text, such as "No"
- `answer`: `"yes"` | `"no"` | undefined (bindable) -- the answer given; set it and the matching response is shown
- `onAnswer`: callback (optional) -- called with `"yes"` or `"no"`. Web Components, HTML, Nunjucks and Alpine: an `answer` event. Angular: the `answerChange` output. Blazor: `AnswerChanged`
- `children`: slot (required) -- the question, such as "Is this page useful?"
- `yesResponse`: slot (optional) -- shown, and focused, after "yes": a thank-you. Web Components: a child with the `yes-response` attribute. Angular: `[yesResponse]`. Nunjucks: `yesResponseHtml`
- `noResponse`: slot (optional) -- shown, and focused, after "no": a thank-you and, if wanted, a short form asking what was wrong. Web Components: a child with `no-response`. Angular: `[noResponse]`. Nunjucks: `noResponseHtml`
- `...restProps`: unknown -- additional attributes spread onto the `<section>`

## Usage

```svelte
<PageFeedback
  label="Page feedback"
  yesLabel="Yes"
  noLabel="No"
  onAnswer={(answer) => record(page, answer)}
>
  <h2>Is this page useful?</h2>
  {#snippet yesResponse()}<p>Thank you for your feedback.</p>{/snippet}
  {#snippet noResponse()}
    <p>Thank you. What was wrong with this page?</p>
    <form
      method="post"
      action="/feedback"
    >
      …
    </form>
  {/snippet}
</PageFeedback>
```

## Keyboard Interactions

- Tab: move to the yes and no buttons
- Enter or Space: answer; focus moves to the response, which is read out
- Tab: on into the response, such as a follow-up form

## ARIA

- A `<section>` named by `label`, a region landmark near the end of the page
- Two native buttons; their text, read after the question, makes the answer clear
- After an answer the question is hidden and the response takes focus (`tabindex="-1"`), so it is read without a live region
- `data-answer` on the root for CSS

## When to Use

- Content pages of a service or site, at the end of the page, to find pages that need work.
- **Prominence:** inline, quiet, after the content: never a pop-up or a modal.

## When Not to Use

- Collecting a rating or a survey: use a `radio-group` or the rating components in a form.
- On a transaction's steps: ask once at the end instead.
- **Misuse:** asking before the person has read the page, or showing it as an interruption.

## Headless

This headless component renders a `<section>`. It ships no CSS and no text, and sends nothing.

## Styles

The consumer provides all CSS styling. Hooks: `.page-feedback`, `.page-feedback[data-answer]`, `.page-feedback-question`, `.page-feedback-actions`, `.page-feedback-yes`, `.page-feedback-no`, `.page-feedback-yes-response`, `.page-feedback-no-response`.

## Testing

- A region named by `label`, with yes and no buttons
- Each answer sets `answer`, calls `onAnswer` once, and shows and focuses the matching response; an `answer` set from outside shows its response

## Known limitations

- Not yet checked with a screen reader.
- One question, two answers. A star or face rating is `five-star-rating-radio-group` or `five-face-rating-radio-group`; a survey is the service's own form.
- The answer is not stored, so it is asked again on the next visit; a service that wants otherwise sets `answer` from its own record.

### Disabled controls

The yes and no buttons are never disabled. Do not set `disabled` or `aria-disabled` on them.

## References

- AGENTS/headless.md
- GOV.UK, "Is this page useful?"

---

Lily™ and Lily Design System™ are trademarks.
