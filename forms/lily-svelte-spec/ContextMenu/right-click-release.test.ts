// A right-click's release does not close the menu it opened (tasks.md P75-T1). macOS fires contextmenu on the press, and
// the release's light dismiss then closed the menu in Firefox and WebKit. jsdom has no light dismiss, so the toggle
// event a browser would fire is dispatched by hand; browser-tests/more-overlays.browser.ts has the real thing.
import { render } from "@testing-library/svelte";
import { createRawSnippet, flushSync } from "svelte";
import { describe, expect, test } from "vitest";
import ContextMenu from "./ContextMenu.svelte";

const items = createRawSnippet(() => ({
    render: () => '<div><div role="menuitem" tabindex="-1">Open</div></div>',
}));

function closedToggle(): Event {
    return Object.assign(new Event("toggle"), { newState: "closed", oldState: "open" });
}

function opened() {
    const view = render(ContextMenu, { label: "Actions", open: true, children: items });
    flushSync();
    return view.container.querySelector<HTMLElement>(".context-menu")!;
}

describe("ContextMenu and the release of the press that opened it", () => {
    test("a close straight after the opening press's release is undone", () => {
        const menu = opened();
        document.dispatchEvent(new Event("pointerup"));
        menu.dispatchEvent(closedToggle());
        flushSync();
        expect(menu.hidden).toBe(false);
        expect(document.activeElement?.textContent).toBe("Open");
    });

    test("after a new press, a close stands", () => {
        const menu = opened();
        document.dispatchEvent(new Event("pointerdown"));
        document.dispatchEvent(new Event("pointerup"));
        menu.dispatchEvent(closedToggle());
        flushSync();
        expect(menu.hidden).toBe(true);
    });

    test("after a key, a close stands", () => {
        const menu = opened();
        document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
        document.dispatchEvent(new Event("pointerup"));
        menu.dispatchEvent(closedToggle());
        flushSync();
        expect(menu.hidden).toBe(true);
    });

    test("with no release, a close stands", () => {
        const menu = opened();
        menu.dispatchEvent(closedToggle());
        flushSync();
        expect(menu.hidden).toBe(true);
    });
});
