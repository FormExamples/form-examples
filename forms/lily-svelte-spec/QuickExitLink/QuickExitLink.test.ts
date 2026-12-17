import { fireEvent, render, screen } from "@testing-library/svelte";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import QuickExitLink from "./QuickExitLink.svelte";
import { exitNavigation } from "../quick-exit";

function textSnippet(text: string) {
    return (($$anchor: Comment) => {
        $$anchor.before(document.createTextNode(text));
    }) as any;
}

const replace = vi.fn();
beforeEach(() => {
    replace.mockReset();
    vi.spyOn(exitNavigation, "replace").mockImplementation(replace);
});
afterEach(() => vi.restoreAllMocks());

const shift = () => fireEvent.keyDown(document, { key: "Shift" });

describe("QuickExitLink", () => {
    test("renders one link to the safe page, named by its text, that tells the safe site nothing", () => {
        render(QuickExitLink, {
            props: { href: "https://example.org/", children: textSnippet("Exit this page") },
        });
        const link = screen.getByRole("link", { name: "Exit this page" });
        expect(link.getAttribute("href")).toBe("https://example.org/");
        expect(link.getAttribute("rel")).toBe("nofollow noreferrer");
        expect(link.getAttribute("class")).toContain("quick-exit-link");
    });

    test("activating it calls onExit, then replaces the history entry", async () => {
        const order: string[] = [];
        replace.mockImplementation(() => order.push("replace"));
        render(QuickExitLink, {
            props: {
                href: "/safe",
                onExit: () => order.push("onExit"),
                children: textSnippet("Exit"),
            },
        });
        const click = new MouseEvent("click", { bubbles: true, cancelable: true });
        screen.getByRole("link").dispatchEvent(click);
        expect(click.defaultPrevented).toBe(true);
        expect(replace).toHaveBeenCalledWith("/safe");
        expect(order).toEqual(["onExit", "replace"]);
    });

    test("Shift three times leaves; another key in between does not", async () => {
        render(QuickExitLink, { props: { href: "/safe", children: textSnippet("Exit") } });
        await shift();
        await shift();
        await fireEvent.keyDown(document, { key: "a" });
        await shift();
        expect(replace).not.toHaveBeenCalled();
        await shift();
        await shift();
        expect(replace).toHaveBeenCalledWith("/safe");
    });

    test("with shortcut off, Shift does nothing", async () => {
        render(QuickExitLink, {
            props: { href: "/safe", shortcut: false, children: textSnippet("Exit") },
        });
        await shift();
        await shift();
        await shift();
        expect(replace).not.toHaveBeenCalled();
    });

    test("the shortcut stops listening when the link is removed", async () => {
        const { unmount } = render(QuickExitLink, {
            props: { href: "/safe", children: textSnippet("Exit") },
        });
        unmount();
        await shift();
        await shift();
        await shift();
        expect(replace).not.toHaveBeenCalled();
    });

    test("label sets aria-label, and other attributes pass through", () => {
        render(QuickExitLink, {
            props: {
                href: "/safe",
                label: "Leave this site now",
                id: "exit",
                children: textSnippet("Exit"),
            },
        });
        const link = screen.getByRole("link", { name: "Leave this site now" });
        expect(link.id).toBe("exit");
    });
});
