// DropdownMenu's opening focus policy and trigger content, from the Roadmaps integration (tasks.md P85-T8, findings 26
// and 32), after the APG menu button: Enter, Space and ArrowDown open on the checked item or the first, ArrowUp on the
// last, and a pointer opening focuses the menu itself.
import { createRawSnippet } from "svelte";
import { fireEvent, render, screen } from "@testing-library/svelte";
import { tick } from "svelte";
import { afterEach, describe, expect, test, vi } from "vitest";
import DropdownMenu from "./DropdownMenu.svelte";

const items = createRawSnippet(() => ({
    render: () =>
        `<div><div role="menuitemradio" aria-checked="false" tabindex="-1">English</div><div role="menuitemradio" aria-checked="true" tabindex="-1">Cymraeg</div><div role="menuitemradio" aria-checked="false" tabindex="-1">Français</div></div>`,
}));
const plain = createRawSnippet(() => ({
    render: () =>
        `<div><div role="menuitem" tabindex="-1">Edit</div><div role="menuitem" tabindex="-1">Delete</div></div>`,
}));

function setup(children = items) {
    render(DropdownMenu, { props: { label: "Language", children } });
    return screen.getByRole("button", { name: "Language" });
}

test("ArrowDown opens on the checked item", async () => {
    const button = setup();
    await fireEvent.keyDown(button, { key: "ArrowDown" });
    await tick();
    expect(document.activeElement?.textContent).toBe("Cymraeg");
});

test("Enter opens on the first item when none is checked", async () => {
    const button = setup(plain);
    await fireEvent.keyDown(button, { key: "Enter" });
    await fireEvent.click(button, { detail: 0 });
    await tick();
    expect(document.activeElement?.textContent).toBe("Edit");
});

test("ArrowUp opens on the last item", async () => {
    const button = setup();
    await fireEvent.keyDown(button, { key: "ArrowUp" });
    await tick();
    expect(document.activeElement?.textContent).toBe("Français");
});

test("a pointer opening focuses the menu, and ArrowDown then reaches the first item", async () => {
    const button = setup(plain);
    await fireEvent.click(button, { detail: 1 });
    await tick();
    const menu = screen.getByRole("menu", { hidden: true });
    expect(document.activeElement).toBe(menu);
    await fireEvent.keyDown(menu, { key: "ArrowDown" });
    expect(document.activeElement?.textContent).toBe("Edit");
});

test("the trigger snippet replaces the button's text, and label still names it", () => {
    const trigger = createRawSnippet(() => ({ render: () => `<span lang="cy">Cymraeg</span>` }));
    render(DropdownMenu, { props: { label: "Language", trigger, children: plain } });
    const button = screen.getByRole("button", { name: "Language" });
    expect(button.querySelector('span[lang="cy"]')!.textContent).toBe("Cymraeg");
    expect(button.classList.contains("dropdown-menu-trigger")).toBe(true);
    expect(
        screen.getByRole("menu", { hidden: true }).classList.contains("dropdown-menu-popup"),
    ).toBe(true);
});

test("a modified arrow and other keys on the trigger leave the menu shut", async () => {
    const button = setup(plain);
    await fireEvent.keyDown(button, { key: "ArrowDown", altKey: true });
    await fireEvent.keyDown(button, { key: "Tab" });
    await tick();
    expect(button.getAttribute("aria-expanded")).toBe("false");
});

test("an arrow on the trigger of an open menu leaves it open", async () => {
    const button = setup(plain);
    await fireEvent.keyDown(button, { key: "ArrowDown" });
    await tick();
    await fireEvent.keyDown(button, { key: "ArrowUp" });
    await tick();
    expect(button.getAttribute("aria-expanded")).toBe("true");
});

// With the Popover API an arrow opens the menu through showPopover; the toggle event then writes `open` back.
type Proto = { showPopover?: () => void; hidePopover?: () => void };
const proto = HTMLElement.prototype as unknown as Proto;
afterEach(() => {
    delete proto.showPopover;
    delete proto.hidePopover;
});

test("with the Popover API an arrow on the trigger calls showPopover", async () => {
    const showPopover = vi.fn();
    proto.showPopover = showPopover as unknown as () => void;
    proto.hidePopover = vi.fn() as unknown as () => void;
    const button = setup(plain);
    await fireEvent.keyDown(button, { key: "ArrowDown" });
    expect(showPopover).toHaveBeenCalledTimes(1);
    // The trigger is the popup's implicit anchor, as for a click (tasks.md P85-T8).
    expect(showPopover).toHaveBeenCalledWith({ source: button });
});

test("with the Popover API a click leaves opening to the browser's command (toggle writes open back)", async () => {
    proto.showPopover = vi.fn() as unknown as () => void;
    proto.hidePopover = vi.fn() as unknown as () => void;
    const button = setup(plain);
    await fireEvent.click(button, { detail: 1 });
    expect(button.getAttribute("aria-expanded")).toBe("false");
});

test('initialFocus "first" opens on the first action though a later radio is checked (Roadmaps "more" menu)', async () => {
    const mixed = createRawSnippet(() => ({
        render: () =>
            `<div><div role="menuitem" tabindex="-1">Rename</div><div role="menuitemradio" aria-checked="true" tabindex="-1">Public</div></div>`,
    }));
    render(DropdownMenu, { props: { label: "More", initialFocus: "first", children: mixed } });
    const button = screen.getByRole("button", { name: "More" });
    await fireEvent.keyDown(button, { key: "ArrowDown" });
    await tick();
    expect(document.activeElement?.textContent).toBe("Rename");
});

test("triggerAttributes and popupAttributes reach their elements; the component keeps its own ARIA", async () => {
    const onclick = vi.fn();
    render(DropdownMenu, {
        props: {
            label: "Language",
            children: plain,
            triggerAttributes: {
                class: "compact",
                style: "anchor-name: --language",
                "data-size": "small",
                "aria-expanded": true,
                onclick,
            },
            popupAttributes: { class: "below", style: "position-anchor: --language", role: "list" },
        },
    });
    const button = screen.getByRole("button", { name: "Language" });
    expect(button.className).toBe("dropdown-menu-trigger compact");
    expect(button.getAttribute("style")).toContain("anchor-name: --language");
    expect(button.dataset.size).toBe("small");
    expect(button.getAttribute("aria-expanded")).toBe("false");
    const menu = screen.getByRole("menu", { hidden: true });
    expect(menu.className).toBe("dropdown-menu-popup below");
    expect(menu.getAttribute("style")).toContain("position-anchor: --language");
    await fireEvent.click(button, { detail: 1 });
    expect(onclick).toHaveBeenCalledTimes(1);
    expect(button.getAttribute("aria-expanded")).toBe("true");
});

test("a disabled trigger does not open the menu", async () => {
    render(DropdownMenu, {
        props: { label: "Language", children: plain, triggerAttributes: { disabled: true } },
    });
    const button = screen.getByRole("button", { name: "Language" }) as HTMLButtonElement;
    expect(button.disabled).toBe(true);
    // click(), as a browser does, sends nothing from a disabled button; fireEvent would dispatch anyway.
    button.click();
    await tick();
    expect(button.getAttribute("aria-expanded")).toBe("false");
});

describe("unavailable items and type-ahead (the Roadmaps audit, 2026-12-16)", () => {
    function open(html: string, onclick = vi.fn()) {
        const children = createRawSnippet(() => ({ render: () => `<div>${html}</div>` }));
        const { container } = render(DropdownMenu, { props: { label: "More", children } });
        container
            .querySelectorAll<HTMLElement>("[data-act]")
            .forEach((el) => el.addEventListener("click", () => onclick(el.dataset.act)));
        return {
            button: screen.getByRole("button", { name: "More" }),
            menu: container.querySelector<HTMLElement>(".dropdown-menu-popup")!,
            onclick,
        };
    }

    test("Enter and Space on an aria-disabled item never run its action", async () => {
        const { button, menu, onclick } = open(
            '<div role="menuitem" tabindex="-1" data-act="edit">Edit</div><div role="menuitem" tabindex="-1" aria-disabled="true" data-act="delete">Delete</div>',
        );
        await fireEvent.keyDown(button, { key: "ArrowDown" });
        await tick();
        const del = menu.querySelector<HTMLElement>('[data-act="delete"]')!;
        del.focus();
        await fireEvent.keyDown(del, { key: "Enter" });
        await fireEvent.keyDown(del, { key: " " });
        expect(onclick).not.toHaveBeenCalled();
    });

    test("arrows skip disabled, hidden and nested-submenu items", async () => {
        const { button } = open(
            '<div role="menuitem" tabindex="-1">Edit</div>' +
                '<div role="menuitem" tabindex="-1" aria-disabled="true">Delete</div>' +
                '<div hidden><div role="menuitem" tabindex="-1">Hidden</div></div>' +
                '<div role="menu"><div role="menuitem" tabindex="-1">Nested</div></div>' +
                '<div role="menuitem" tabindex="-1">Share</div>',
        );
        await fireEvent.keyDown(button, { key: "ArrowDown" });
        await tick();
        expect(document.activeElement?.textContent).toBe("Edit");
        await fireEvent.keyDown(document.activeElement!, { key: "ArrowDown" });
        expect(document.activeElement?.textContent).toBe("Share");
        await fireEvent.keyDown(document.activeElement!, { key: "ArrowDown" });
        expect(document.activeElement?.textContent).toBe("Edit");
    });

    test("a printable character moves to the next item that starts with it", async () => {
        const { button } = open(
            '<div role="menuitem" tabindex="-1">Edit</div><div role="menuitem" tabindex="-1">Share</div><div role="menuitem" tabindex="-1">Save</div>',
        );
        await fireEvent.keyDown(button, { key: "ArrowDown" });
        await tick();
        await fireEvent.keyDown(document.activeElement!, { key: "s" });
        expect(document.activeElement?.textContent).toBe("Share");
        await fireEvent.keyDown(document.activeElement!, { key: "S" });
        expect(document.activeElement?.textContent).toBe("Save");
    });

    test("a character no item starts with leaves focus where it is", async () => {
        const { button } = open(
            '<div role="menuitem" tabindex="-1">Edit</div><div role="menuitem" tabindex="-1">Share</div>',
        );
        await fireEvent.keyDown(button, { key: "ArrowDown" });
        await tick();
        const event = new KeyboardEvent("keydown", { key: "z", bubbles: true, cancelable: true });
        document.activeElement!.dispatchEvent(event);
        expect(document.activeElement?.textContent).toBe("Edit");
        expect(event.defaultPrevented).toBe(false);
    });

    test("with every item disabled, opening focuses the menu and Escape still closes it", async () => {
        const { button, menu } = open(
            '<div role="menuitem" tabindex="-1" aria-disabled="true">Delete</div>',
        );
        await fireEvent.keyDown(button, { key: "ArrowDown" });
        await tick();
        expect(document.activeElement).toBe(menu);
        await fireEvent.keyDown(menu, { key: "ArrowDown" });
        expect(document.activeElement).toBe(menu);
        await fireEvent.keyDown(menu, { key: "Escape" });
        await tick();
        expect(button.getAttribute("aria-expanded")).toBe("false");
    });
});

test("trigger handlers can veto both pointer and keyboard opening", async () => {
    const cancel = vi.fn((event: Event) => event.preventDefault());
    render(DropdownMenu, {
        props: {
            label: "Language",
            children: items,
            triggerAttributes: { onclick: cancel, onkeydown: cancel },
        },
    });
    const button = screen.getByRole("button");
    await fireEvent.click(button);
    expect(screen.queryByRole("menu")).toBeNull();
    await fireEvent.keyDown(button, { key: "ArrowDown" });
    expect(screen.queryByRole("menu")).toBeNull();
    expect(cancel).toHaveBeenCalledTimes(2);
});

test("an aria-disabled trigger prevents the native command and fallback opening", async () => {
    render(DropdownMenu, {
        props: {
            label: "Language",
            children: items,
            triggerAttributes: { "aria-disabled": "true" },
        },
    });
    const button = screen.getByRole("button");
    expect(await fireEvent.click(button)).toBe(false);
    await fireEvent.keyDown(button, { key: "ArrowDown" });
    expect(screen.queryByRole("menu")).toBeNull();
});

test.each([{ isComposing: true }, { keyCode: 229 }])(
    "does not take arrow keys from an input method (%o)",
    async (init) => {
        const button = setup();
        expect(await fireEvent.keyDown(button, { key: "ArrowDown", ...init })).toBe(true);
        expect(screen.queryByRole("menu")).toBeNull();
    },
);

test("ArrowUp from the trigger returns to the last action in an open menu", async () => {
    const button = setup();
    await fireEvent.keyDown(button, { key: "ArrowDown" });
    button.focus();
    await fireEvent.keyDown(button, { key: "ArrowUp" });
    expect(document.activeElement?.textContent).toBe("Français");
});

test("changing initialFocus while navigating leaves the current item focused", async () => {
    const { rerender } = render(DropdownMenu, {
        props: { label: "Language", children: items, open: true },
    });
    const last = screen.getByText("Français");
    last.focus();
    await rerender({ initialFocus: "first" });
    expect(document.activeElement).toBe(last);
});
