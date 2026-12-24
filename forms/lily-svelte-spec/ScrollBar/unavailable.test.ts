import { fireEvent, render } from "@testing-library/svelte";
import type { Component } from "svelte";
import { expect, test } from "vitest";

import ScrollBar from "./ScrollBar.svelte";

test("an aria-disabled scroll bar keeps its position and leaves the key alone", async () => {
    const { container, rerender } = render(ScrollBar as unknown as Component, {
        props: { label: "Page", value: 50, "aria-disabled": "true" } as Record<string, unknown>,
    });
    const bar = container.querySelector(".scroll-bar")!;
    expect(await fireEvent.keyDown(bar, { key: "End" })).toBe(true);
    expect(bar.getAttribute("aria-valuenow")).toBe("50");
    await rerender({ "aria-disabled": undefined });
    expect(await fireEvent.keyDown(bar, { key: "End" })).toBe(false);
    expect(bar.getAttribute("aria-valuenow")).toBe("100");
});
