// DropdownMenu and ContextMenu share one key handler, popupMenuKeydown in menu-keys (tasks.md P87-T16): a disabled item's
// action never runs, arrows skip it, a letter finds an item, and Tab closes the menu without being prevented.
import { createRawSnippet, flushSync } from "svelte";
import { render } from "@testing-library/svelte";
import { expect, test, vi } from "vitest";
import ContextMenu from "./ContextMenu.svelte";

const children = createRawSnippet(() => ({
    render: () =>
        `<div><div role="menuitem" tabindex="-1">Edit</div><div role="menuitem" tabindex="-1" aria-disabled="true">Delete</div><div role="menuitemradio" aria-checked="false" tabindex="-1">Share</div></div>`,
}));
const press = (key: string) => {
    const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
    document.activeElement!.dispatchEvent(event);
    return event;
};
const focused = () => document.activeElement?.textContent;

function setup() {
    render(ContextMenu, { props: { label: "Actions", open: true, children } });
    return document.querySelector<HTMLElement>(".context-menu")!;
}

test("ContextMenu skips and never runs a disabled item, finds one by letter, and closes on Tab", () => {
    const menu = setup();
    expect(focused()).toBe("Edit");
    press("ArrowDown");
    expect(focused()).toBe("Share");
    press("e");
    expect(focused()).toBe("Edit");

    const act = vi.fn();
    const disabled = menu.querySelector<HTMLElement>("[aria-disabled]")!;
    disabled.addEventListener("click", act);
    disabled.focus();
    for (const key of ["Enter", " "]) expect(press(key).defaultPrevented).toBe(true);
    expect(act).not.toHaveBeenCalled();
    expect(!menu.hidden).toBe(true);

    expect(press("Tab").defaultPrevented).toBe(false);
    flushSync();
    expect(!menu.hidden).toBe(false);
});

test("where the browser has the Popover API, Tab hides the popover", () => {
    const proto = HTMLElement.prototype as unknown as Record<string, unknown>;
    const hidePopover = vi.fn();
    Object.assign(proto, { showPopover: vi.fn(), hidePopover, togglePopover: vi.fn() });
    try {
        const menu = setup();
        hidePopover.mockClear();
        // jsdom hides what it takes for a closed popover, so no item can have focus: the key goes to the menu.
        menu.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab", bubbles: true }));
        expect(hidePopover).toHaveBeenCalledTimes(1);
    } finally {
        delete proto.showPopover;
        delete proto.hidePopover;
        delete proto.togglePopover;
    }
});
