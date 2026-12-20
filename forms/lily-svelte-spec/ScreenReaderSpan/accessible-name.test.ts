// The space before hidden text (tasks.md P96-T37, correcting P93-T5): Orca joined "Change" and a hidden "name" into one
// word when the space between them was a plain one, before the span or inside it, because layout drops a collapsible
// space at the edge of the clipped span and Chromium exposes the text as laid out. The docs put a no-break space first
// inside the span. jsdom has no layout, so the exposed text is checked in the SvelteKit examples' Playwright spec
// e2e/screen-reader-span-separators.spec.ts, with the accessible name (dom-accessibility-api trims a no-break space at the
// edge of a child, which browsers do not, so the name is checked in real engines there); here the markup is.
import { render, screen } from "@testing-library/svelte";
import { expect, test } from "vitest";
import Harness from "./ScreenReaderSpanName.test.svelte";

const NBSP = String.fromCharCode(0xa0);

test("visible text, then hidden text that starts with a no-break space", () => {
    render(Harness);
    expect(screen.getByRole("link").textContent).toBe("Change" + NBSP + "name");
    expect(screen.getByRole("button").textContent).toBe("Revoke" + NBSP + "Living room speaker");
});

test("the separator is a no-break space inside the span, never a plain space", () => {
    render(Harness);
    for (const control of [screen.getByRole("link"), screen.getByRole("button")]) {
        const hidden = control.querySelector(".screen-reader-span")!;
        expect(hidden.textContent!.startsWith(NBSP)).toBe(true);
        expect(control.textContent).not.toContain(" " + hidden.textContent);
        expect(control.textContent).not.toMatch(/ $/);
    }
});
