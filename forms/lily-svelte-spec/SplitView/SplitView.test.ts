import { render } from "@testing-library/svelte";
import { describe, expect, test, vi } from "vitest";

import Subject from "./SplitView.svelte";

function textSnippet(text: string) {
    return (($$anchor: Comment) => {
        const node = document.createTextNode(text);
        $$anchor.before(node);
    }) as any;
}

describe("SplitView", () => {
    test("renders with the split-view class and aria-label", () => {
        const { container } = render(Subject, {
            props: {
                label: "Editor and preview",
                primary: textSnippet("PRIMARY"),
                secondary: textSnippet("SECONDARY"),
            },
        });

        const root = container.querySelector("div.split-view") as HTMLElement;
        expect(root).toBeTruthy();
        expect(root.getAttribute("aria-label")).toBe("Editor and preview");
    });

    test("default orientation is horizontal and exposed as data attribute", () => {
        const { container } = render(Subject, {
            props: {
                label: "L",
                primary: textSnippet("P"),
                secondary: textSnippet("S"),
            },
        });

        const root = container.querySelector(".split-view") as HTMLElement;
        expect(root.getAttribute("data-orientation")).toBe("horizontal");
    });

    test("vertical orientation is exposed as data attribute", () => {
        const { container } = render(Subject, {
            props: {
                label: "L",
                orientation: "vertical",
                primary: textSnippet("P"),
                secondary: textSnippet("S"),
            },
        });

        const root = container.querySelector(".split-view") as HTMLElement;
        expect(root.getAttribute("data-orientation")).toBe("vertical");
    });

    test("default splitPercent is 50 and exposed as data attribute", () => {
        const { container } = render(Subject, {
            props: {
                label: "L",
                primary: textSnippet("P"),
                secondary: textSnippet("S"),
            },
        });

        const root = container.querySelector(".split-view") as HTMLElement;
        expect(root.getAttribute("data-split-percent")).toBe("50");
    });

    test("renders primary and secondary section panels", () => {
        const { container } = render(Subject, {
            props: {
                label: "L",
                primary: textSnippet("PRIMARY-CONTENT"),
                secondary: textSnippet("SECONDARY-CONTENT"),
            },
        });

        const primary = container.querySelector("section.split-view-primary") as HTMLElement;
        const secondary = container.querySelector("section.split-view-secondary") as HTMLElement;
        expect(primary.textContent).toContain("PRIMARY-CONTENT");
        expect(secondary.textContent).toContain("SECONDARY-CONTENT");
    });

    test("default divider has role separator and ARIA values", () => {
        const { container } = render(Subject, {
            props: {
                label: "L",
                splitPercent: 60,
                primary: textSnippet("P"),
                secondary: textSnippet("S"),
            },
        });

        const sep = container.querySelector(".split-view-divider") as HTMLElement;
        expect(sep.getAttribute("role")).toBe("separator");
        expect(sep.getAttribute("aria-orientation")).toBe("horizontal");
        expect(sep.getAttribute("aria-valuenow")).toBe("60");
        expect(sep.getAttribute("aria-valuemin")).toBe("0");
        expect(sep.getAttribute("aria-valuemax")).toBe("100");
        expect(sep.getAttribute("tabindex")).toBe("0");
    });

    test("custom divider snippet replaces the default separator", () => {
        const { container } = render(Subject, {
            props: {
                label: "L",
                primary: textSnippet("P"),
                secondary: textSnippet("S"),
                divider: textSnippet("CUSTOM-DIVIDER"),
            },
        });

        expect(container.querySelector(".split-view-divider")).toBeNull();
        expect(container.textContent).toContain("CUSTOM-DIVIDER");
    });

    test("appends consumer class to base class", () => {
        const { container } = render(Subject, {
            props: {
                label: "L",
                class: "extra",
                primary: textSnippet("P"),
                secondary: textSnippet("S"),
            },
        });

        const root = container.querySelector(".split-view") as HTMLElement;
        expect(root.className).toContain("split-view");
        expect(root.className).toContain("extra");
    });

    test("is a named group when labelled", () => {
        const { container } = render(Subject, {
            props: {
                label: "Story",
                primary: textSnippet("P"),
                secondary: textSnippet("S"),
            } as any,
        });
        const root = container.querySelector(".split-view");
        expect(root?.getAttribute("role")).toBe("group");
        expect(root?.getAttribute("aria-label")).toBe("Story");
    });

    test("omits role when label is not provided", () => {
        const { container } = render(Subject, {
            props: {
                primary: textSnippet("P"),
                secondary: textSnippet("S"),
            } as any,
        });
        expect(container.querySelector(".split-view")?.hasAttribute("role")).toBe(false);
    });

    test("a custom slot tracks a replacement handle and its externally updated value without taking over either pane", async () => {
        const slot = document.createElement("div");
        const divider = (($anchor: Comment) => {
            $anchor.before(slot);
        }) as any;
        const onSplitChange = vi.fn();
        const { container } = render(Subject, {
            props: {
                label: "Editor",
                primary: textSnippet("P"),
                secondary: textSnippet("S"),
                divider,
                onSplitChange,
            },
        });
        const root = container.querySelector<HTMLElement>(".split-view")!;
        function handle(value: number) {
            const node = document.createElement("div");
            node.setAttribute("role", "separator");
            node.setAttribute("aria-valuenow", String(value));
            return node;
        }
        for (const pane of root.querySelectorAll("section")) pane.append(handle(15));
        await Promise.resolve();
        expect(root.dataset.splitPercent).toBe("50");
        const first = handle(30);
        slot.append(first);
        await Promise.resolve();
        expect(root.dataset.splitPercent).toBe("30");
        const next = handle(60);
        first.replaceWith(next);
        await Promise.resolve();
        const move = (el: HTMLElement) =>
            el.dispatchEvent(
                new KeyboardEvent("keydown", {
                    bubbles: true,
                    cancelable: true,
                    key: "ArrowRight",
                }),
            );
        expect(move(first)).toBe(true);
        expect(move(next)).toBe(false);
        expect(onSplitChange.mock.calls).toEqual([[61]]);
        await new Promise((resolve) => setTimeout(resolve, 0));
        next.setAttribute("aria-valuenow", "40");
        await Promise.resolve();
        expect(root.dataset.splitPercent).toBe("40");
        expect(next.style.getPropertyValue("--splitter-position")).toBe("40%");
        expect(onSplitChange).toHaveBeenCalledOnce();
    });
});
