import { describe, it, expect } from "vitest";
import { render } from "@testing-library/svelte";
import { createRawSnippet } from "svelte";
import PhaseBanner from "./PhaseBanner.svelte";

function textSnippet(text: string) {
    return createRawSnippet(() => ({
        render: () => `<span>${text}</span>`,
    }));
}

describe("PhaseBanner", () => {
    it("renders with class", () => {
        const { container } = render(PhaseBanner, {
            props: { label: "Test", children: textSnippet("content") },
        });
        const el = container.querySelector(".phase-banner");
        expect(el).toBeTruthy();
    });

    it("has role=group with a label", () => {
        const { container } = render(PhaseBanner, { props: { label: "Story" } as any });
        const root = container.querySelector(".phase-banner")!;
        expect(root.getAttribute("role")).toBe("group");
        expect(root.getAttribute("aria-label")).toBe("Story");
    });

    it("omits role when label is not provided", () => {
        const { container } = render(PhaseBanner, {
            props: { children: textSnippet("content") } as any,
        });
        expect(container.querySelector(".phase-banner")?.hasAttribute("role")).toBe(false);
    });
});
