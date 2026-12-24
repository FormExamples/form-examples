// The tab stop when an item is unavailable, and where MutationObserver is missing.
import { fireEvent, render } from "@testing-library/svelte";
import { createRawSnippet, type Component } from "svelte";
import { afterEach, expect, test, vi } from "vitest";

import Menu from "../Menu/Menu.svelte";
import { watchTabStops } from "./watch-tab-stops";

afterEach(() => vi.unstubAllGlobals());

test("without MutationObserver the tab stops are set once, and cleaning up still detaches", () => {
    vi.stubGlobal("MutationObserver", undefined);
    const sync = vi.fn();
    const detach = vi.fn();
    const stop = watchTabStops(document.createElement("div"), sync, detach);
    expect(sync).toHaveBeenCalledOnce();
    stop();
    expect(detach).toHaveBeenCalledOnce();
});

test("a pointer that focuses an unavailable menu item leaves the tab stop on a usable one", async () => {
    const { container } = render(Menu as unknown as Component, {
        props: {
            label: "Actions",
            children: createRawSnippet(() => ({
                render: () =>
                    '<div><button role="menuitem" aria-disabled="true">Cut</button><button role="menuitem">Copy</button></div>',
            })),
        } as Record<string, unknown>,
    });
    const [cut, copy] = container.querySelectorAll("button");
    expect([cut.tabIndex, copy.tabIndex]).toEqual([-1, 0]);
    cut.focus();
    expect([cut.tabIndex, copy.tabIndex]).toEqual([-1, 0]);
    copy.focus();
    expect([cut.tabIndex, copy.tabIndex]).toEqual([-1, 0]);
    await fireEvent.keyDown(copy, { key: "ArrowDown" });
});
