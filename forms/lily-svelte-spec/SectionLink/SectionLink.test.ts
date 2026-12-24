import { describe, it, expect } from "vitest";
import { render } from "@testing-library/svelte";
import { createRawSnippet } from "svelte";
import SectionLink from "./SectionLink.svelte";

function textSnippet(text: string) {
    return createRawSnippet(() => ({
        render: () => `<span>${text}</span>`,
    }));
}

describe("SectionLink", () => {
    it("renders with class", () => {
        const { container } = render(SectionLink, {
            props: { label: "Test", children: textSnippet("content") },
        });
        const el = container.querySelector(".section-link");
        expect(el).toBeTruthy();
    });

    it("uses a nonblank label and respects a direct accessible name", async () => {
        const { getByRole, rerender } = render(SectionLink, {
            props: { label: "  ", children: textSnippet("Overview") },
        });
        const element = getByRole("link");
        expect(element.hasAttribute("aria-label")).toBe(false);
        await rerender({ label: "Overview of services" });
        expect(getByRole("link", { name: "Overview of services" })).toBe(element);
        await rerender({ "aria-label": "Overview of local services" });
        expect(getByRole("link", { name: "Overview of local services" })).toBe(element);
    });
});
