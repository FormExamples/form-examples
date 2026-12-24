import { fireEvent, render, screen } from "@testing-library/svelte";
import { describe, expect, test, vi } from "vitest";

import PageFeedback from "./PageFeedback.svelte";

function textSnippet(text: string) {
    return (($$anchor: Comment) => {
        const p = document.createElement("p");
        p.textContent = text;
        $$anchor.before(p);
    }) as any;
}

const base = {
    label: "Page feedback",
    yesLabel: "Yes",
    noLabel: "No",
    children: textSnippet("Is this page useful?"),
    yesResponse: textSnippet("Thanks."),
    noResponse: textSnippet("What was wrong?"),
};

const shown = (el: Element) => !el.closest("[hidden]");

describe("PageFeedback", () => {
    test("is a region named by its label, with yes and no buttons and nothing answered", () => {
        render(PageFeedback, { props: { ...base, class: "extra" } });
        const region = screen.getByRole("region", { name: "Page feedback" });
        expect(region.tagName).toBe("SECTION");
        expect(region.className).toContain("page-feedback");
        expect(region.className).toContain("extra");
        expect(region.hasAttribute("data-answer")).toBe(false);
        expect(screen.getByRole("button", { name: "Yes" }).getAttribute("type")).toBe("button");
        expect(screen.getByRole("button", { name: "No" }).getAttribute("type")).toBe("button");
        expect(shown(screen.getByText("Is this page useful?"))).toBe(true);
        expect(shown(screen.getByText("Thanks."))).toBe(false);
        expect(shown(screen.getByText("What was wrong?"))).toBe(false);
    });

    for (const [name, answer, text] of [
        ["Yes", "yes", "Thanks."],
        ["No", "no", "What was wrong?"],
    ] as const) {
        test(`answering "${name}" records ${answer}, then shows and focuses its response`, async () => {
            const onAnswer = vi.fn();
            const { container } = render(PageFeedback, { props: { ...base, onAnswer } });
            await fireEvent.click(screen.getByRole("button", { name }));
            await vi.waitFor(() =>
                expect(document.activeElement).toBe(
                    container.querySelector(`.page-feedback-${answer}-response`),
                ),
            );
            expect(onAnswer).toHaveBeenCalledTimes(1);
            expect(onAnswer).toHaveBeenCalledWith(answer);
            expect(container.querySelector(".page-feedback")!.getAttribute("data-answer")).toBe(
                answer,
            );
            expect(shown(screen.getByText("Is this page useful?"))).toBe(false);
            expect(shown(screen.getByText(text))).toBe(true);
        });
    }

    test("an answer given from outside shows its response", () => {
        render(PageFeedback, { props: { ...base, answer: "no" } });
        expect(shown(screen.getByText("What was wrong?"))).toBe(true);
        expect(shown(screen.getByText("Is this page useful?"))).toBe(false);
    });

    test("leaves focus at the destination chosen by onAnswer", async () => {
        const next = document.createElement("button");
        document.body.append(next);
        try {
            render(PageFeedback, { props: { ...base, onAnswer: () => next.focus() } });
            const button = screen.getByRole("button", { name: base.yesLabel });
            button.focus();
            await fireEvent.click(button);
            expect(document.activeElement).toBe(next);
        } finally {
            next.remove();
        }
    });
    test("ignores choices while hidden and after the first response", async () => {
        const onAnswer = vi.fn();
        const { rerender } = render(PageFeedback, { props: { ...base, onAnswer } });
        const first = screen.getByRole("button", { name: base.yesLabel });
        const second = screen.getByRole("button", { name: base.noLabel });
        await rerender({ hidden: true });
        await fireEvent.click(second);
        expect(onAnswer).not.toHaveBeenCalled();
        await rerender({ hidden: false });
        await fireEvent.click(first);
        await fireEvent.click(second);
        expect(onAnswer.mock.calls).toEqual([["yes"]]);
    });
});
