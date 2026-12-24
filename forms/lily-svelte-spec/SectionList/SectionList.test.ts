import { describe, it, expect } from "vitest";
import { render } from "@testing-library/svelte";
import { createRawSnippet } from "svelte";
import SectionList from "./SectionList.svelte";

function textSnippet(text: string) {
    return createRawSnippet(() => ({
        render: () => `<span>${text}</span>`,
    }));
}

describe("SectionList", () => {
    it("renders with class", () => {
        const { container } = render(SectionList, {
            props: { label: "Test", children: textSnippet("content") },
        });
        const el = container.querySelector(".section-list");
        expect(el).toBeTruthy();
    });

    it("uses a nonblank label and respects a direct accessible name", async () => {
        const { getByRole, rerender } = render(SectionList, {
            props: {
                label: "  ",
                children: createRawSnippet(() => ({ render: () => "<li>Overview</li>" })),
            },
        });
        const element = getByRole("list");
        expect(element.hasAttribute("aria-label")).toBe(false);
        await rerender({ label: "Overview of services" });
        expect(getByRole("list", { name: "Overview of services" })).toBe(element);
        await rerender({ "aria-label": "Overview of local services" });
        expect(getByRole("list", { name: "Overview of local services" })).toBe(element);
    });
});
