import { createRawSnippet } from "svelte";
import { render, screen } from "@testing-library/svelte";
import { userEvent, type UserEvent } from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";

import Subject from "./DropdownMenu.svelte";

function menuItemsSnippet() {
    return (($$anchor: Comment) => {
        const li1 = document.createElement("li");
        li1.setAttribute("role", "menuitem");
        li1.setAttribute("tabindex", "-1");
        li1.textContent = "Edit";
        const li2 = document.createElement("li");
        li2.setAttribute("role", "menuitem");
        li2.setAttribute("tabindex", "-1");
        li2.textContent = "Delete";
        $$anchor.before(li1, li2);
    }) as any;
}

function textSnippet(text: string) {
    return (($$anchor: Comment) => {
        const node = document.createTextNode(text);
        $$anchor.before(node);
    }) as any;
}

describe("DropdownMenu", () => {
    test("renders a toggle button", () => {
        render(Subject, { props: { label: "Options", children: menuItemsSnippet() } });
        expect(screen.getByRole("button", { name: "Options" })).toBeTruthy();
    });

    test("button has aria-haspopup", () => {
        render(Subject, { props: { label: "Options", children: menuItemsSnippet() } });
        expect(screen.getByRole("button").getAttribute("aria-haspopup")).toBe("true");
    });

    test("button shows aria-expanded false when closed", () => {
        render(Subject, { props: { label: "Options", children: menuItemsSnippet() } });
        expect(screen.getByRole("button").getAttribute("aria-expanded")).toBe("false");
    });

    test("menu hidden when closed", () => {
        render(Subject, { props: { label: "Options", children: menuItemsSnippet() } });
        expect(screen.queryByRole("menu")).toBeNull();
    });

    test("clicking button opens menu", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { label: "Options", children: menuItemsSnippet() } });
        await user.click(screen.getByRole("button"));
        expect(screen.getByRole("menu")).toBeTruthy();
    });

    test("button shows aria-expanded true when open", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { label: "Options", children: menuItemsSnippet() } });
        await user.click(screen.getByRole("button"));
        expect(screen.getByRole("button").getAttribute("aria-expanded")).toBe("true");
    });

    test("ArrowDown navigates items", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { label: "Options", open: true, children: menuItemsSnippet() } });
        const items = screen.getAllByRole("menuitem");
        items[0].focus();
        await user.keyboard("{ArrowDown}");
        expect(document.activeElement).toBe(items[1]);
    });

    test("ArrowUp navigates items", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { label: "Options", open: true, children: menuItemsSnippet() } });
        const items = screen.getAllByRole("menuitem");
        items[1].focus();
        await user.keyboard("{ArrowUp}");
        expect(document.activeElement).toBe(items[0]);
    });

    test("Escape closes menu", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { label: "Options", open: true, children: menuItemsSnippet() } });
        screen.getByRole("menu").focus();
        await user.keyboard("{Escape}");
        expect(screen.queryByRole("menu")).toBeNull();
    });

    test("ArrowDown wraps from the last item to the first, ArrowUp from the first to the last", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { label: "Options", open: true, children: menuItemsSnippet() } });
        const items = screen.getAllByRole("menuitem");
        items[1].focus();
        await user.keyboard("{ArrowDown}");
        expect(document.activeElement).toBe(items[0]);
        await user.keyboard("{ArrowUp}");
        expect(document.activeElement).toBe(items[1]);
    });

    test("Home and End move to the first and last item", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { label: "Options", open: true, children: menuItemsSnippet() } });
        const items = screen.getAllByRole("menuitem");
        items[0].focus();
        await user.keyboard("{End}");
        expect(document.activeElement).toBe(items[1]);
        await user.keyboard("{Home}");
        expect(document.activeElement).toBe(items[0]);
    });

    test("a light dismiss (the popover's toggle to closed) closes the menu and updates the button", async () => {
        render(Subject, { props: { label: "Options", open: true, children: menuItemsSnippet() } });
        const menu = screen.getByRole("menu");
        const toggle = Object.assign(new Event("toggle"), { newState: "closed", oldState: "open" });
        menu.dispatchEvent(toggle);
        await Promise.resolve();
        expect(screen.getByRole("button", { name: "Options" }).getAttribute("aria-expanded")).toBe(
            "false",
        );
    });

    test("passes through attributes", () => {
        render(Subject, {
            props: { label: "Options", "data-testid": "dd", children: menuItemsSnippet() },
        });
        expect(screen.getByTestId("dd")).toBeTruthy();
    });

    test("subjectLabel is a non-interactive first part that names the menu", () => {
        const { container } = render(Subject, {
            props: {
                label: "Actions",
                open: true,
                subjectLabel: "Ada Lovelace, blood pressure 3 Nov",
                children: menuItemsSnippet(),
            },
        });
        const menu = container.querySelector("[role='menu']") as HTMLElement;
        const subject = menu.firstElementChild as HTMLElement;
        expect(subject.className).toBe("dropdown-menu-subject");
        expect(subject.getAttribute("role")).toBe("none");
        expect(subject.textContent?.trim()).toBe("Ada Lovelace, blood pressure 3 Nov");
        expect(
            screen.getByRole("menu", { hidden: true, name: "Ada Lovelace, blood pressure 3 Nov" }),
        ).toBe(menu);
        expect(menu.hasAttribute("aria-label")).toBe(false);
    });
});

describe("DropdownMenu and modifier keys", () => {
    // With Alt, Ctrl or Meta held the key is the browser's (tasks.md P69-T2); the plain key shows the setup bites.
    test("leaves Alt, Ctrl and Meta to the browser", () => {
        const { container } = render(Subject, {
            props: {
                label: "L",
                open: true,
                children: createRawSnippet(() => ({ render: () => "<span></span>" })),
            },
        });
        const el = container.querySelector<HTMLElement>('[role="menu"]')!;
        el.insertAdjacentHTML(
            "beforeend",
            '<button role="menuitem">A</button><button role="menuitem">B</button>',
        );
        const press = (key: string, init: KeyboardEventInit = {}) => {
            const event = new KeyboardEvent("keydown", {
                key,
                bubbles: true,
                cancelable: true,
                ...init,
            });
            el.dispatchEvent(event);
            return event.defaultPrevented;
        };
        for (const modifier of ["altKey", "ctrlKey", "metaKey"])
            expect(press("ArrowDown", { [modifier]: true })).toBe(false);
        expect(press("ArrowDown")).toBe(true);
    });

    test("menuLabel names the menu apart from the button; subjectLabel still wins", () => {
        render(Subject, {
            props: {
                label: "Language: English",
                menuLabel: "Language",
                children: menuItemsSnippet(),
            },
        });
        expect(screen.getByRole("button", { name: "Language: English" })).toBeTruthy();
        const menu = document.querySelector(".dropdown-menu-popup")!;
        expect(menu.getAttribute("aria-label")).toBe("Language");
    });

    test("without menuLabel the menu takes the button's label", () => {
        render(Subject, { props: { label: "Options", children: menuItemsSnippet() } });
        expect(document.querySelector(".dropdown-menu-popup")!.getAttribute("aria-label")).toBe(
            "Options",
        );
    });

    test("Tab on an item closes the menu, hands focus to the trigger and is not prevented", async () => {
        const user = userEvent.setup();
        render(Subject, { props: { label: "Options", children: menuItemsSnippet() } });
        const button = screen.getByRole("button", { name: "Options" });
        button.focus();
        await user.keyboard("{ArrowDown}");
        const item = document.querySelector<HTMLElement>('[role="menuitem"]')!;
        expect(document.activeElement).toBe(item);
        const tab = new KeyboardEvent("keydown", { key: "Tab", bubbles: true, cancelable: true });
        item.dispatchEvent(tab);
        expect(tab.defaultPrevented).toBe(false);
        expect(document.activeElement).toBe(button);
        await Promise.resolve();
        expect(button.getAttribute("aria-expanded")).toBe("false");
    });
});

describe("DropdownMenu focus on closing", () => {
    test("focus an item's action moved out of the menu stays there; it is not pulled back to the trigger", async () => {
        const user = userEvent.setup();
        const outside = document.createElement("input");
        outside.setAttribute("aria-label", "Search");
        document.body.append(outside);
        try {
            const children = (($$anchor: Comment) => {
                const item = document.createElement("li");
                item.setAttribute("role", "menuitem");
                item.setAttribute("tabindex", "-1");
                item.textContent = "Find";
                item.addEventListener("click", () => outside.focus());
                $$anchor.before(item);
            }) as any;
            render(Subject, { props: { label: "Options", open: true, children } });
            const button = screen.getByRole("button", { name: "Options" });
            await user.click(screen.getByText("Find"));
            expect(button.getAttribute("aria-expanded")).toBe("false");
            expect(document.activeElement).toBe(outside);
        } finally {
            outside.remove();
        }
    });
});

describe("DropdownMenu Tab where the browser has the Popover API", () => {
    test("Tab hides the popover and hands focus to the trigger", async () => {
        const proto = HTMLElement.prototype as unknown as Record<string, unknown>;
        const hide = vi.fn();
        Object.assign(proto, { showPopover: vi.fn(), hidePopover: hide, togglePopover: vi.fn() });
        try {
            const user = userEvent.setup();
            render(Subject, { props: { label: "Options", children: menuItemsSnippet() } });
            const button = screen.getByRole("button", { name: "Options" });
            button.focus();
            await user.keyboard("{ArrowDown}");
            const item = document.querySelector<HTMLElement>('[role="menuitem"]')!;
            item.focus();
            hide.mockClear();
            item.dispatchEvent(
                new KeyboardEvent("keydown", { key: "Tab", bubbles: true, cancelable: true }),
            );
            expect(hide).toHaveBeenCalledTimes(1);
            expect(document.activeElement).toBe(button);
        } finally {
            delete proto.showPopover;
            delete proto.hidePopover;
            delete proto.togglePopover;
        }
    });
});
