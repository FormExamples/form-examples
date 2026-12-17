import { render, screen } from "@testing-library/svelte";
import { describe, expect, test } from "vitest";
import Citation from "./Citation.svelte";

describe("Citation", () => {
    test("renders with content", () => {
        render(Citation, { props: { label: "Test" } as any });
        const el = document.querySelector(".citation") as HTMLElement;
        expect(el).toBeTruthy();
        expect(el.getAttribute("class")).toContain("citation");
    });

    test("omits screen-reader span when label is omitted", () => {
        const { container } = render(Citation, { props: {} as any });
        expect(container.querySelector(".screen-reader-span")).toBeNull();
    });
});
