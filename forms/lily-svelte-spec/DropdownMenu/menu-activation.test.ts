import { render, screen } from "@testing-library/svelte";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";

import DropdownMenu from "./DropdownMenu.svelte";
import ContextMenu from "../ContextMenu/ContextMenu.svelte";

// tasks.md P75-T2a: the APG menu button. Enter or Space on a focused item activates it (the items are role="menuitem"
// elements, not buttons, so the key did nothing before) and closes the menu; a click on an item closes it too.

function items(spies: Record<string, () => void>) {
    return (($$anchor: Comment) => {
        for (const [name, spy] of Object.entries(spies)) {
            const item = document.createElement("div");
            item.setAttribute("role", "menuitem");
            item.tabIndex = -1;
            item.textContent = name;
            item.addEventListener("click", spy);
            $$anchor.before(item);
        }
    }) as any;
}

const menus = [
    ["DropdownMenu", DropdownMenu, () => screen.getByRole("button").getAttribute("aria-expanded")],
    ["ContextMenu", ContextMenu, () => String(!screen.getByRole("menu", { hidden: true }).hidden)],
] as const;

for (const [name, Subject, isOpen] of menus) {
    describe(`${name}: choosing an item`, () => {
        for (const key of ["{Enter}", " "]) {
            test(`${key === " " ? "Space" : "Enter"} activates the focused item and closes the menu`, async () => {
                const print = vi.fn();
                const other = vi.fn();
                render(Subject as any, {
                    props: {
                        label: "Actions",
                        open: true,
                        children: items({ Print: print, Export: other }),
                    },
                });
                expect(isOpen()).toBe("true");
                screen.getByText("Print").focus();
                await userEvent.setup().keyboard(key);
                expect(print).toHaveBeenCalledTimes(1);
                expect(other).not.toHaveBeenCalled();
                expect(isOpen()).toBe("false");
            });
        }

        test("a click on an item closes the menu", async () => {
            const print = vi.fn();
            render(Subject as any, {
                props: { label: "Actions", open: true, children: items({ Print: print }) },
            });
            await userEvent.setup().click(screen.getByText("Print"));
            expect(print).toHaveBeenCalledTimes(1);
            expect(isOpen()).toBe("false");
        });

        test("a click on the menu outside any item, or on a disabled item, leaves it open", async () => {
            const print = vi.fn();
            render(Subject as any, {
                props: { label: "Actions", open: true, children: items({ Print: print }) },
            });
            const user = userEvent.setup();
            await user.click(screen.getByRole("menu", { hidden: true }));
            expect(isOpen()).toBe("true");
            screen.getByText("Print").setAttribute("aria-disabled", "true");
            await user.click(screen.getByText("Print"));
            expect(isOpen()).toBe("true");
        });

        test("Enter with no item focused does nothing", async () => {
            const print = vi.fn();
            render(Subject as any, {
                props: { label: "Actions", open: true, children: items({ Print: print }) },
            });
            const menu = screen.getByRole("menu", { hidden: true });
            menu.tabIndex = -1;
            menu.focus();
            await userEvent.setup().keyboard("{Enter}");
            expect(print).not.toHaveBeenCalled();
            expect(isOpen()).toBe("true");
        });
    });
}
