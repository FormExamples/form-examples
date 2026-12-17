import { render, screen } from "@testing-library/svelte";
import { userEvent } from "@testing-library/user-event";
import { tick } from "svelte";
import { describe, expect, test, vi } from "vitest";

import Subject from "./SplitButton.svelte";

// tasks.md P75-T2b: the APG menu button. A chosen item in the split-button's menu closes it and returns focus to the
// trigger; a disabled item, a submenu's parent and a click beside the items leave it open.

function items(
    spies: Record<string, () => void>,
    attrs: Record<string, Record<string, string>> = {},
) {
    return (($$anchor: Comment) => {
        const menu = document.createElement("div");
        menu.setAttribute("role", "menu");
        for (const [name, spy] of Object.entries(spies)) {
            const item = document.createElement("div");
            item.setAttribute("role", "menuitem");
            item.tabIndex = -1;
            item.textContent = name;
            for (const [k, v] of Object.entries(attrs[name] ?? {})) item.setAttribute(k, v);
            item.addEventListener("click", spy);
            menu.append(item);
        }
        $$anchor.before(menu);
    }) as any;
}

function setup(attrs: Record<string, Record<string, string>> = {}) {
    const print = vi.fn();
    render(Subject, {
        props: {
            label: "Save options",
            primaryLabel: "Save",
            menuLabel: "More save options",
            menuOpen: true,
            children: items({ Print: print, Export: vi.fn() }, attrs),
        },
    });
    const trigger = screen.getByRole("button", { name: "More save options" });
    return { print, trigger, isOpen: () => trigger.getAttribute("aria-expanded") };
}

describe("SplitButton: choosing an item", () => {
    test("a click on an item closes the menu", async () => {
        const { print, isOpen } = setup();
        expect(isOpen()).toBe("true");
        await userEvent.setup().click(screen.getByText("Print"));
        expect(print).toHaveBeenCalledTimes(1);
        expect(isOpen()).toBe("false");
    });

    test("an item chosen with focus in the menu returns focus to the trigger", async () => {
        const { trigger, isOpen } = setup();
        const item = screen.getByText("Print");
        item.focus();
        item.click();
        await tick();
        expect(isOpen()).toBe("false");
        expect(document.activeElement).toBe(trigger);
    });

    test("an item chosen with focus elsewhere closes the menu and leaves focus where it was", async () => {
        const { isOpen } = setup();
        const primary = screen.getByRole("button", { name: "Save" });
        primary.focus();
        screen.getByText("Print").click();
        await tick();
        expect(isOpen()).toBe("false");
        expect(document.activeElement).toBe(primary);
    });

    test("a disabled item, a submenu's parent and the menu itself leave it open", async () => {
        const { isOpen } = setup({
            Print: { "aria-disabled": "true" },
            Export: { "aria-controls": "more" },
        });
        const user = userEvent.setup();
        await user.click(screen.getByText("Print"));
        await user.click(screen.getByText("Export"));
        await user.click(screen.getByRole("menu", { hidden: true }));
        expect(isOpen()).toBe("true");
    });
});
