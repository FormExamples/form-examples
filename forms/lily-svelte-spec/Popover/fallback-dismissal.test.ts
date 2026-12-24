// Without the Popover API (jsdom, older browsers) the popup components close themselves:
// a press outside, Escape, or a chosen item. With it, the browser does, and they stay out of the way.
import { fireEvent, render } from "@testing-library/svelte";
import { createRawSnippet, tick, type Component } from "svelte";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import ActionGroup from "../ActionGroup/ActionGroup.svelte";
import ContextMenu from "../ContextMenu/ContextMenu.svelte";
import ContextualHelp from "../ContextualHelp/ContextualHelp.svelte";
import DropdownMenu from "../DropdownMenu/DropdownMenu.svelte";

const items = createRawSnippet(() => ({
    render: () =>
        '<div><button type="button" role="menuitem">Copy</button><button type="button" role="menuitem">Move</button></div>',
}));
const show = (component: unknown, props: Record<string, unknown>) =>
    render(component as Component, { props });

/** Stand in for the Popover API, recording each call. */
function addPopoverApi() {
    const calls: string[] = [];
    const proto = HTMLElement.prototype as unknown as Record<string, unknown>;
    proto.showPopover = () => calls.push("show");
    proto.hidePopover = () => calls.push("hide");
    return calls;
}
afterEach(() => {
    const proto = HTMLElement.prototype as unknown as Record<string, unknown>;
    delete proto.showPopover;
    delete proto.hidePopover;
});

describe("ActionGroup overflow", () => {
    function open(props: Record<string, unknown> = {}) {
        const { container } = show(ActionGroup, { label: "Editing", overflow: items, ...props });
        const trigger = container.querySelector<HTMLElement>(".action-group-overflow-trigger")!;
        const menu = container.querySelector<HTMLElement>(".action-group-overflow-menu")!;
        const isOpen = () => trigger.getAttribute("aria-expanded") === "true";
        return { container, trigger, menu, isOpen };
    }

    test("a press outside closes it, and a press on the trigger does not", async () => {
        const { trigger, menu, isOpen } = open();
        await fireEvent.click(trigger);
        expect(isOpen()).toBe(true);
        await fireEvent.pointerDown(trigger);
        await fireEvent.pointerDown(menu);
        expect(isOpen()).toBe(true);
        await fireEvent.pointerDown(document.body);
        expect(isOpen()).toBe(false);
    });

    test("opening from the keyboard moves focus to the first item; from a pointer it does not", async () => {
        const { trigger, menu } = open();
        trigger.focus();
        await fireEvent.click(trigger, { detail: 1 });
        expect(document.activeElement).toBe(trigger);
        await fireEvent.click(trigger, { detail: 1 });
        await fireEvent.click(trigger, { detail: 0 });
        expect(document.activeElement).toBe(menu.querySelector("button"));
    });

    test("focus that has already moved elsewhere is left alone", async () => {
        const other = document.createElement("button");
        document.body.append(other);
        const { trigger } = open({ onOverflowToggle: () => other.focus() });
        trigger.focus();
        await fireEvent.click(trigger, { detail: 0 });
        expect(document.activeElement).toBe(other);
        other.remove();
    });

    test("Escape closes it and returns focus to the trigger; another key does not", async () => {
        const { trigger, menu, isOpen } = open();
        trigger.focus();
        await fireEvent.click(trigger, { detail: 0 });
        const first = menu.querySelector("button")!;
        await fireEvent.keyDown(first, { key: "a" });
        expect(isOpen()).toBe(true);
        await fireEvent.keyDown(first, { key: "Escape" });
        expect(isOpen()).toBe(false);
        expect(document.activeElement).toBe(trigger);
    });

    test("choosing an item closes it and returns focus to the trigger", async () => {
        const { trigger, menu, isOpen } = open();
        trigger.focus();
        await fireEvent.click(trigger, { detail: 0 });
        await fireEvent.click(menu.querySelector("button")!);
        expect(isOpen()).toBe(false);
        expect(document.activeElement).toBe(trigger);
    });

    test("with the Popover API the click leaves the state to the browser", async () => {
        addPopoverApi();
        const { trigger, isOpen } = open();
        await fireEvent.click(trigger);
        expect(isOpen()).toBe(false);
    });

    test("inside a toolbar the group leaves the tab stops to the toolbar", async () => {
        const buttons = createRawSnippet(() => ({
            render: () => '<div><button id="a">A</button><button id="b">B</button></div>',
        }));
        const toolbar = document.createElement("div");
        toolbar.className = "tool-bar";
        toolbar.setAttribute("role", "toolbar");
        document.body.append(toolbar);
        const nested = render(ActionGroup as unknown as Component, {
            target: toolbar,
            props: { label: "Editing", children: buttons } as Record<string, unknown>,
        });
        await tick();
        expect(nested.container.querySelector("#b")!.hasAttribute("tabindex")).toBe(false);
        const alone = show(ActionGroup, { label: "Editing", children: buttons });
        await tick();
        expect(alone.container.querySelectorAll('[tabindex="-1"]')).toHaveLength(1);
        toolbar.remove();
    });
});

describe("ContextualHelp", () => {
    function open(props: Record<string, unknown> = {}) {
        const { container } = show(ContextualHelp, {
            label: "About this field",
            triggerLabel: "?",
            children: createRawSnippet(() => ({ render: () => "<button>Close</button>" })),
            ...props,
        });
        const trigger = container.querySelector<HTMLElement>(".contextual-help-trigger")!;
        const panel = container.querySelector<HTMLElement>(".contextual-help-panel")!;
        return { trigger, panel, isOpen: () => trigger.getAttribute("aria-expanded") === "true" };
    }

    test("a press outside closes it", async () => {
        const { trigger, panel, isOpen } = open();
        await fireEvent.click(trigger);
        await fireEvent.pointerDown(panel);
        expect(isOpen()).toBe(true);
        await fireEvent.pointerDown(document.body);
        expect(isOpen()).toBe(false);
    });

    test("Escape in the panel closes it and returns focus; it does nothing while closed", async () => {
        const { trigger, panel, isOpen } = open();
        expect(await fireEvent.keyDown(trigger, { key: "Escape" })).toBe(true);
        await fireEvent.click(trigger);
        panel.querySelector("button")!.focus();
        await fireEvent.keyDown(panel.querySelector("button")!, { key: "a" });
        expect(isOpen()).toBe(true);
        await fireEvent.keyDown(panel.querySelector("button")!, { key: "Escape" });
        expect(isOpen()).toBe(false);
        expect(document.activeElement).toBe(trigger);
    });

    test("with the Popover API, neither a click, a press outside nor Escape changes the state", async () => {
        addPopoverApi();
        const { trigger, isOpen } = open({ expanded: true });
        await fireEvent.click(trigger);
        await fireEvent.pointerDown(document.body);
        await fireEvent.keyDown(trigger, { key: "Escape" });
        expect(isOpen()).toBe(true);
    });
});

describe("ContextMenu", () => {
    let opener: HTMLButtonElement;
    beforeEach(() => {
        opener = document.createElement("button");
        document.body.append(opener);
        opener.focus();
        return () => opener.remove();
    });

    test("choosing an item closes it and returns focus to the opener", async () => {
        const { container } = show(ContextMenu, { label: "Row", open: true, children: items });
        const menu = container.querySelector<HTMLElement>(".context-menu")!;
        const first = menu.querySelector("button")!;
        expect(document.activeElement).toBe(first);
        await fireEvent.click(first);
        expect(menu.hidden).toBe(true);
        expect(document.activeElement).toBe(opener);
    });

    test("keys and clicks on a closed menu do nothing", async () => {
        const { container } = show(ContextMenu, { label: "Row", children: items });
        const first = container.querySelector("button")!;
        expect(await fireEvent.keyDown(first, { key: "ArrowDown" })).toBe(true);
        await fireEvent.click(first);
        expect(document.activeElement).toBe(opener);
    });

    test("with the Popover API the browser returns focus, and Tab hides the popover", async () => {
        const calls = addPopoverApi();
        const returned = vi.spyOn(opener, "focus");
        const { container } = show(ContextMenu, { label: "Row", open: true, children: items });
        const first = container.querySelector("button")!;
        await fireEvent.keyDown(first, { key: "Tab" });
        expect(calls.at(-1)).toBe("hide");
        await fireEvent.click(first);
        await tick();
        expect(calls.at(-1)).toBe("hide");
        expect(returned).not.toHaveBeenCalled();
    });
});

describe("DropdownMenu", () => {
    function open(props: Record<string, unknown> = {}) {
        const { container } = show(DropdownMenu, { label: "Actions", children: items, ...props });
        const trigger = container.querySelector<HTMLElement>(".dropdown-menu-trigger")!;
        const menu = container.querySelector<HTMLElement>(".dropdown-menu-popup")!;
        return { trigger, menu };
    }

    test("a press outside closes it", async () => {
        const { trigger, menu } = open();
        await fireEvent.click(trigger);
        expect(menu.hidden).toBe(false);
        await fireEvent.pointerDown(document.body);
        expect(menu.hidden).toBe(true);
    });

    test("an empty menu takes focus itself", () => {
        const { menu } = open({ open: true, children: undefined });
        expect(document.activeElement).toBe(menu);
    });

    test("a key on a closed menu reaches the consumer and does nothing else", async () => {
        const onkeydown = vi.fn();
        const { menu } = open({ popupAttributes: { onkeydown } });
        expect(await fireEvent.keyDown(menu, { key: "ArrowDown" })).toBe(true);
        expect(onkeydown).toHaveBeenCalledOnce();
    });

    test("choosing an item before the toggle event arrives still hides the popover", async () => {
        const calls = addPopoverApi();
        const { menu } = open();
        await fireEvent.click(menu.querySelector("button")!);
        expect(calls.at(-1)).toBe("hide");
    });

    test("a click on a trigger that is aria-disabled is cancelled", async () => {
        const { trigger, menu } = open({ triggerAttributes: { "aria-disabled": "true" } });
        expect(await fireEvent.click(trigger)).toBe(false);
        expect(menu.hidden).toBe(true);
    });
});
