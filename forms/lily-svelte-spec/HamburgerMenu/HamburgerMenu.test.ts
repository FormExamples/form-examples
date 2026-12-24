import { createRawSnippet } from "svelte";
import { render, screen } from "@testing-library/svelte";
import { userEvent, type UserEvent } from "@testing-library/user-event";
import { describe, expect, test } from "vitest";

import type { Component } from "svelte";

import Tested from "./HamburgerMenu.svelte";

// These tests leave required props out on purpose, to prove what the component does then.
const Subject = Tested as unknown as Component<Record<string, unknown>>;

function textSnippet(text: string) {
    return (($$anchor: Comment) => {
        const node = document.createTextNode(text);
        $$anchor.before(node);
    }) as any;
}

describe("HamburgerMenu", () => {
    test("renders toggle button", () => {
        render(Subject, { props: { label: "Menu", children: textSnippet("Nav") } });
        expect(screen.getByRole("button", { name: "Menu" })).toBeTruthy();
    });

    test("button has aria-expanded false when closed", () => {
        render(Subject, { props: { children: textSnippet("Nav") } });
        expect(screen.getByRole("button").getAttribute("aria-expanded")).toBe("false");
    });

    test("navigation hidden when closed", () => {
        render(Subject, { props: { children: textSnippet("Nav") } });
        expect(screen.queryByRole("navigation")).toBeNull();
    });

    test("clicking opens navigation", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { children: textSnippet("Nav items") } });
        await user.click(screen.getByRole("button"));
        expect(screen.getByRole("navigation")).toBeTruthy();
    });

    test("has aria-expanded true when open", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { children: textSnippet("Nav") } });
        await user.click(screen.getByRole("button"));
        expect(screen.getByRole("button").getAttribute("aria-expanded")).toBe("true");
    });

    test("passes through attributes", () => {
        render(Subject, { props: { "data-testid": "hm", children: textSnippet("Nav") } });
        expect(screen.getByTestId("hm")).toBeTruthy();
    });

    test("only references a mounted navigation panel and restores focus on Escape", async () => {
        const user = userEvent.setup();
        const children = createRawSnippet(() => ({ render: () => '<a href="/news">News</a>' }));
        render(Tested, { props: { label: "Site menu", children } });
        const button = screen.getByRole("button");
        expect(button.hasAttribute("aria-controls")).toBe(false);
        await user.click(button);
        const panel = screen.getByRole("navigation");
        expect(button.getAttribute("aria-controls")).toBe(panel.id);
        screen.getByRole("link").focus();
        await user.keyboard("{Escape}");
        expect(button.hasAttribute("aria-controls")).toBe(false);
        expect(document.activeElement).toBe(button);
        await user.click(button);
        expect(screen.getByRole("navigation").id).toBe(panel.id);
    });
    test("a cancelled Escape leaves the menu open until the handler is removed", async () => {
        const user = userEvent.setup();
        const { rerender } = render(Tested, {
            props: {
                label: "Site menu",
                children: textSnippet("Pages"),
                open: true,
                onkeydown: (event) => event.preventDefault(),
            },
        });
        const button = screen.getByRole("button");
        button.focus();
        await user.keyboard("{Escape}");
        expect(button.getAttribute("aria-expanded")).toBe("true");
        await rerender({ onkeydown: undefined });
        await user.keyboard("{Escape}");
        expect(button.getAttribute("aria-expanded")).toBe("false");
    });
    test("a disabled menu toggle stays reachable but cannot open its panel", async () => {
        const user = userEvent.setup();
        const { rerender } = render(Tested, {
            props: { label: "Menu", children: textSnippet("Pages"), "aria-disabled": true },
        });
        const trigger = screen.getByRole("button");
        await user.tab();
        expect(document.activeElement).toBe(trigger);
        await user.keyboard("{Enter}");
        expect(screen.queryByRole("navigation")).toBeNull();
        await rerender({ "aria-disabled": false });
        await user.keyboard("{Enter}");
        expect(screen.getByRole("navigation")).toBeTruthy();
    });

    test("a cancelled click leaves the panel closed", async () => {
        render(Subject, { props: { label: "Details", children: textSnippet("Content") } });
        const button = screen.getByRole("button");
        button.addEventListener("click", (event) => event.preventDefault(), {
            capture: true,
            once: true,
        });
        const user = userEvent.setup();
        await user.click(button);
        expect(button.getAttribute("aria-expanded")).toBe("false");
        await user.click(button);
        expect(button.getAttribute("aria-expanded")).toBe("true");
    });
});
