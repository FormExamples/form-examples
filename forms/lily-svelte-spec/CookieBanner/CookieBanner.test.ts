import { fireEvent, render, screen } from "@testing-library/svelte";
import { describe, expect, test, vi } from "vitest";

import CookieBanner from "./CookieBanner.svelte";

function textSnippet(text: string) {
    return (($$anchor: Comment) => {
        const p = document.createElement("p");
        p.textContent = text;
        $$anchor.before(p);
    }) as any;
}

const base = {
    label: "Cookies on Example",
    acceptLabel: "Accept additional cookies",
    rejectLabel: "Reject additional cookies",
    children: textSnippet("May we use analytics cookies?"),
    accepted: textSnippet("You accepted."),
    rejected: textSnippet("You rejected."),
};

const shown = (el: Element) => !el.closest("[hidden]");

describe("CookieBanner", () => {
    test("is a region named by its label, with two buttons of equal weight and nothing chosen", () => {
        render(CookieBanner, { props: { ...base, class: "extra", id: "cookies" } });
        const region = screen.getByRole("region", { name: "Cookies on Example" });
        expect(region.tagName).toBe("SECTION");
        expect(region.className).toBe("cookie-banner extra");
        expect(region.id).toBe("cookies");
        expect(region.hasAttribute("data-decision")).toBe(false);
        const accept = screen.getByRole("button", { name: "Accept additional cookies" });
        const reject = screen.getByRole("button", { name: "Reject additional cookies" });
        expect(accept.tagName).toBe(reject.tagName);
        expect(accept.getAttribute("type")).toBe("button");
        expect(shown(screen.getByText("May we use analytics cookies?"))).toBe(true);
        expect(shown(screen.getByText("You accepted."))).toBe(false);
        expect(shown(screen.getByText("You rejected."))).toBe(false);
    });

    for (const [name, decision, text] of [
        ["Accept additional cookies", "accepted", "You accepted."],
        ["Reject additional cookies", "rejected", "You rejected."],
    ] as const) {
        test(`choosing "${name}" records ${decision}, then shows and focuses its confirmation`, async () => {
            const onDecision = vi.fn();
            const { container } = render(CookieBanner, { props: { ...base, onDecision } });
            await fireEvent.click(screen.getByRole("button", { name }));
            expect(onDecision).toHaveBeenCalledTimes(1);
            expect(onDecision).toHaveBeenCalledWith(decision);
            expect(container.querySelector(".cookie-banner")!.getAttribute("data-decision")).toBe(
                decision,
            );
            expect(shown(screen.getByText("May we use analytics cookies?"))).toBe(false);
            const message = container.querySelector(`.cookie-banner-${decision}`)!;
            expect(shown(screen.getByText(text))).toBe(true);
            expect(document.activeElement).toBe(message);
        });
    }

    test("a decision given from outside shows its confirmation", () => {
        render(CookieBanner, { props: { ...base, decision: "rejected" } });
        expect(shown(screen.getByText("You rejected."))).toBe(true);
        expect(shown(screen.getByText("May we use analytics cookies?"))).toBe(false);
    });

    test("hideLabel gives a hide button after a choice, which hides the banner", async () => {
        const { container } = render(CookieBanner, {
            props: { ...base, hideLabel: "Hide this message" },
        });
        const hide = container.querySelector<HTMLButtonElement>(".cookie-banner-hide")!;
        expect(hide.hidden).toBe(true);
        await fireEvent.click(screen.getByRole("button", { name: "Accept additional cookies" }));
        expect(hide.hidden).toBe(false);
        await fireEvent.click(screen.getByRole("button", { name: "Hide this message" }));
        expect(container.querySelector<HTMLElement>(".cookie-banner")!.hidden).toBe(true);
    });

    test("without hideLabel there is no hide button", () => {
        const { container } = render(CookieBanner, { props: base });
        expect(container.querySelector(".cookie-banner-hide")).toBeNull();
    });

    test("leaves focus at the destination chosen by onDecision", async () => {
        const next = document.createElement("button");
        document.body.append(next);
        try {
            render(CookieBanner, { props: { ...base, onDecision: () => next.focus() } });
            const button = screen.getByRole("button", { name: base.acceptLabel });
            button.focus();
            await fireEvent.click(button);
            expect(document.activeElement).toBe(next);
        } finally {
            next.remove();
        }
    });
    test("ignores choices while hidden and after the first response", async () => {
        const onDecision = vi.fn();
        const { rerender } = render(CookieBanner, { props: { ...base, onDecision } });
        const first = screen.getByRole("button", { name: base.acceptLabel });
        const second = screen.getByRole("button", { name: base.rejectLabel });
        await rerender({ hidden: true });
        await fireEvent.click(second);
        expect(onDecision).not.toHaveBeenCalled();
        await rerender({ hidden: false });
        await fireEvent.click(first);
        await fireEvent.click(second);
        expect(onDecision.mock.calls).toEqual([["accepted"]]);
    });
    test("a blank hide label never creates an unnamed button after consent", async () => {
        const { rerender } = render(CookieBanner, {
            props: { ...base, decision: "accepted", hideLabel: " " },
        });
        expect(screen.queryByRole("button")).toBeNull();
        await rerender({ hideLabel: "Fermer" });
        await fireEvent.click(screen.getByRole("button", { name: "Fermer" }));
        expect(screen.queryByRole("region")).toBeNull();
    });
});
