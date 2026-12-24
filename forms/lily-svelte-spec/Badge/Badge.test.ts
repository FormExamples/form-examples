import { render, screen } from "@testing-library/svelte";
import { describe, expect, test } from "vitest";

import Subject from "./Badge.svelte";

// Helper to create a Svelte 5 snippet for children content.
function textSnippet(text: string) {
    return (($$anchor: Comment) => {
        const node = document.createTextNode(text);
        $$anchor.before(node);
    }) as any;
}

describe("Badge", () => {
    test("is a plain span, not a live region, by default (P85-T5)", () => {
        render(Subject, {
            props: {
                children: textSnippet("New"),
            },
        });

        const badge: HTMLElement = document.querySelector(".badge") as HTMLElement;
        expect(badge).toBeTruthy();
        expect(badge.textContent).toContain("New");
        expect(badge.getAttribute("role")).toBeNull();
    });

    test("defaults to type default", () => {
        render(Subject, {
            props: {
                children: textSnippet("Badge"),
            },
        });

        const badge: HTMLElement = document.querySelector(".badge") as HTMLElement;
        expect(badge.getAttribute("data-type")).toBe("default");
    });

    test("applies custom type", () => {
        render(Subject, {
            props: {
                type: "error",
                children: textSnippet("Error"),
            },
        });

        const badge: HTMLElement = document.querySelector(".badge") as HTMLElement;
        expect(badge.getAttribute("data-type")).toBe("error");
    });

    test("applies aria-label when label prop is provided", () => {
        render(Subject, {
            props: {
                label: "3 unread messages",
                children: textSnippet("3"),
            },
        });

        const badge: HTMLElement = document.querySelector(".badge") as HTMLElement;
        expect(badge.getAttribute("aria-label")).toBe("3 unread messages");
        expect(badge.getAttribute("role")).toBe("img");
    });

    test("does not set aria-label when label prop is not provided", () => {
        render(Subject, {
            props: {
                children: textSnippet("Info"),
            },
        });

        const badge: HTMLElement = document.querySelector(".badge") as HTMLElement;
        expect(badge.getAttribute("aria-label")).toBeNull();
    });

    test("passes through additional HTML attributes", () => {
        render(Subject, {
            props: {
                "data-testid": "my-badge",
                id: "badge-1",
                children: textSnippet("Tag"),
            },
        });

        const badge: HTMLElement = screen.getByTestId("my-badge");
        expect(badge.getAttribute("id")).toBe("badge-1");
    });

    test("live: a polite live region, role=status (P85-T5)", () => {
        render(Subject, { props: { live: true, children: textSnippet("4") } });

        const badge: HTMLElement = screen.getByRole("status");
        expect(badge.textContent).toContain("4");
        expect(badge.getAttribute("aria-label")).toBeNull();
    });

    test("live with a label: role=status named by the label (P85-T5)", () => {
        render(Subject, {
            props: { live: true, label: "4 unread messages", children: textSnippet("4") },
        });

        const badge: HTMLElement = screen.getByRole("status");
        expect(badge.getAttribute("aria-label")).toBe("4 unread messages");
    });

    test("a blank label leaves static text available until a reference is supplied", async () => {
        const { container, rerender } = render(Subject, {
            props: { label: " \u00a0", children: textSnippet("3") },
        });
        const badge = container.querySelector(".badge")!;
        expect(badge.hasAttribute("role")).toBe(false);
        expect(badge.hasAttribute("aria-label")).toBe(false);
        await rerender({ "aria-labelledby": "messages" });
        expect(badge.getAttribute("role")).toBe("img");
        expect(badge.getAttribute("aria-labelledby")).toBe("messages");
        await rerender({ "aria-labelledby": "\u3000", "aria-label": "  未読  " });
        expect(badge.hasAttribute("aria-labelledby")).toBe(false);
        expect(badge.getAttribute("aria-label")).toBe("  未読  ");
        expect(badge.getAttribute("role")).toBe("img");
        await rerender({ "aria-label": "\t", live: true });
        expect(badge.hasAttribute("aria-label")).toBe(false);
        expect(badge.getAttribute("role")).toBe("status");
        expect(badge.textContent).toBe("3");
    });
});
