import { describe, it, expect } from "vitest";
import { render } from "@testing-library/svelte";
import { createRawSnippet } from "svelte";
import SectionNav from "./SectionNav.svelte";

function textSnippet(text: string) {
    return createRawSnippet(() => ({
        render: () => `<span>${text}</span>`,
    }));
}

describe("SectionNav", () => {
    it("renders with class", () => {
        const { container } = render(SectionNav, {
            props: { label: "Test", children: textSnippet("content") },
        });
        const el = container.querySelector(".section-nav");
        expect(el).toBeTruthy();
    });

    it("uses a nonblank label and respects a direct accessible name", async () => {
        const { getByRole, rerender } = render(SectionNav, {
            props: { label: "  ", children: textSnippet("Overview") },
        });
        const element = getByRole("navigation");
        expect(element.hasAttribute("aria-label")).toBe(false);
        await rerender({ label: "Overview of services" });
        expect(getByRole("navigation", { name: "Overview of services" })).toBe(element);
        await rerender({ "aria-label": "Overview of local services" });
        expect(getByRole("navigation", { name: "Overview of local services" })).toBe(element);
    });
});
