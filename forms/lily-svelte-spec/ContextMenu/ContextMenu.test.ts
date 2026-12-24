import { createRawSnippet } from "svelte";
import { render, screen } from "@testing-library/svelte";
import { userEvent, type UserEvent } from "@testing-library/user-event";
import { describe, expect, test } from "vitest";

import Subject from "./ContextMenu.svelte";

function textSnippet(text: string) {
    return (($$anchor: Comment) => {
        const node = document.createTextNode(text);
        $$anchor.before(node);
    }) as any;
}

function menuItemsSnippet() {
    return (($$anchor: Comment) => {
        const li1 = document.createElement("li");
        li1.setAttribute("role", "menuitem");
        li1.setAttribute("tabindex", "-1");
        li1.textContent = "Cut";
        const li2 = document.createElement("li");
        li2.setAttribute("role", "menuitem");
        li2.setAttribute("tabindex", "-1");
        li2.textContent = "Copy";
        const li3 = document.createElement("li");
        li3.setAttribute("role", "menuitem");
        li3.setAttribute("tabindex", "-1");
        li3.textContent = "Paste";
        $$anchor.before(li1, li2, li3);
    }) as any;
}

describe("ContextMenu", () => {
    test("hidden when open is false", () => {
        render(Subject, {
            props: { label: "Actions", open: false, children: textSnippet("Items") },
        });
        expect(screen.queryByRole("menu")).toBeNull();
    });

    test("visible when open is true", () => {
        render(Subject, {
            props: { label: "Actions", open: true, children: textSnippet("Items") },
        });
        expect(screen.getByRole("menu", { name: "Actions" })).toBeTruthy();
    });

    test("renders children", () => {
        render(Subject, {
            props: { label: "Actions", open: true, children: textSnippet("Custom Content") },
        });
        expect(screen.getByRole("menu").textContent).toContain("Custom Content");
    });

    test("passes through attributes", () => {
        render(Subject, {
            props: {
                label: "Actions",
                open: true,
                "data-testid": "ctx",
                children: textSnippet("Items"),
            },
        });
        expect(screen.getByTestId("ctx")).toBeTruthy();
    });

    test("has correct aria-label", () => {
        render(Subject, {
            props: { label: "File actions", open: true, children: textSnippet("Items") },
        });
        expect(screen.getByRole("menu").getAttribute("aria-label")).toBe("File actions");
    });

    test("ArrowDown navigates to next item", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { label: "Actions", open: true, children: menuItemsSnippet() } });
        const items = screen.getAllByRole("menuitem");
        items[0].focus();
        await user.keyboard("{ArrowDown}");
        expect(document.activeElement).toBe(items[1]);
    });

    test("ArrowUp navigates to previous item", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { label: "Actions", open: true, children: menuItemsSnippet() } });
        const items = screen.getAllByRole("menuitem");
        items[1].focus();
        await user.keyboard("{ArrowUp}");
        expect(document.activeElement).toBe(items[0]);
    });

    test("ArrowDown wraps from last to first", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { label: "Actions", open: true, children: menuItemsSnippet() } });
        const items = screen.getAllByRole("menuitem");
        items[2].focus();
        await user.keyboard("{ArrowDown}");
        expect(document.activeElement).toBe(items[0]);
    });

    test("Home moves focus to first item", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { label: "Actions", open: true, children: menuItemsSnippet() } });
        const items = screen.getAllByRole("menuitem");
        items[2].focus();
        await user.keyboard("{Home}");
        expect(document.activeElement).toBe(items[0]);
    });

    test("End moves focus to last item", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { label: "Actions", open: true, children: menuItemsSnippet() } });
        const items = screen.getAllByRole("menuitem");
        items[0].focus();
        await user.keyboard("{End}");
        expect(document.activeElement).toBe(items[2]);
    });

    test("Escape closes the menu", async () => {
        const user = userEvent.setup();
        render(Subject, { props: { label: "Actions", open: true, children: menuItemsSnippet() } });
        screen.getAllByRole("menuitem")[0].focus();
        await user.keyboard("{Escape}");
        expect(screen.queryByRole("menu")).toBeNull();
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
        expect(subject.className).toBe("context-menu-subject");
        expect(subject.getAttribute("role")).toBe("none");
        expect(subject.textContent?.trim()).toBe("Ada Lovelace, blood pressure 3 Nov");
        expect(
            screen.getByRole("menu", { hidden: true, name: "Ada Lovelace, blood pressure 3 Nov" }),
        ).toBe(menu);
        expect(menu.hasAttribute("aria-label")).toBe(false);
    });

    test("ArrowUp wraps from first item to last item", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { label: "Actions", open: true, children: menuItemsSnippet() } });
        const items = screen.getAllByRole("menuitem");
        items[0].focus();
        await user.keyboard("{ArrowUp}");
        expect(document.activeElement).toBe(items[2]);
    });

    test("subjectLabel alone names the menu without requiring label", () => {
        const { container } = render(Subject, {
            props: {
                open: true,
                subjectLabel: "Record actions",
                children: menuItemsSnippet(),
            } as any,
        });
        const menu = container.querySelector("[role='menu']") as HTMLElement;
        expect(screen.getByRole("menu", { hidden: true, name: "Record actions" })).toBe(menu);
    });
});

describe("ContextMenu and modifier keys", () => {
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

    test("Escape from an empty fallback menu restores the opener", async () => {
        const opener = document.body.appendChild(document.createElement("button"));
        try {
            opener.focus();
            render(Subject, {
                props: { label: "Actions", open: true, children: textSnippet("No actions") },
            });
            expect(document.activeElement).toBe(screen.getByRole("menu"));
            await userEvent.setup().keyboard("{Escape}");
            expect(screen.queryByRole("menu")).toBeNull();
            expect(document.activeElement).toBe(opener);
        } finally {
            opener.remove();
        }
    });

    test("submenu triggers and cancelled choices leave the menu open until an outside press", async () => {
        const user = userEvent.setup();
        render(Subject, { props: { label: "Actions", open: true, children: menuItemsSnippet() } });
        const [cut, copy] = screen.getAllByRole("menuitem");
        cut.setAttribute("aria-controls", "more");
        copy.addEventListener("click", (event) => event.preventDefault());
        await user.click(cut);
        await user.click(copy);
        expect(screen.getByRole("menu")).toBeTruthy();
        await user.click(document.body);
        expect(screen.queryByRole("menu")).toBeNull();
    });
});
