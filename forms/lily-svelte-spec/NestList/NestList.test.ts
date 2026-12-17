import { render } from "@testing-library/svelte";
import { createRawSnippet } from "svelte";
import { describe, expect, test } from "vitest";
import NestList from "./NestList.svelte";

const children = createRawSnippet(() => ({ render: () => "<span>Words</span>" }));

describe("NestList", () => {
    test("renders its element, base class, class hook and rest props", () => {
        const { container } = render(NestList, {
            props: { ...{ label: "Electronics" }, class: "extra", "data-test": "x", children },
        });
        const el = container.querySelector("ol.nest-list")!;
        expect(el.getAttribute("aria-label")).toBe("Electronics");
        expect(el.classList.contains("extra")).toBe(true);
        expect(el.getAttribute("data-test")).toBe("x");
        expect(el.textContent!.trim()).toBe("Words");
    });
});
