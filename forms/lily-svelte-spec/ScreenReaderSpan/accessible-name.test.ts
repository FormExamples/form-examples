// The space before ScreenReaderSpan (tasks.md P93-T5): Orca joined "Change" and a hidden "name" into one word when the
// space was inside the hidden span. The docs keep a literal space outside it; the accessible name keeps the words apart.
import { render, screen } from "@testing-library/svelte";
import { expect, test } from "vitest";
import Harness from "./ScreenReaderSpanName.test.svelte";

test("visible text, a space, then hidden text give a name with the space", () => {
    render(Harness);
    expect(screen.getByRole("link").textContent).toBe("Change name");
    expect(screen.getByRole("link", { name: "Change name" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Revoke Living room speaker" })).toBeTruthy();
});

test("the span itself adds no space of its own", () => {
    render(Harness);
    const hidden = screen.getByRole("link").querySelector(".screen-reader-span")!;
    expect(hidden.textContent).toBe("name");
});
