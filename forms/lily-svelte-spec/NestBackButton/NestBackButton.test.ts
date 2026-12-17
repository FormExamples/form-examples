import { render } from "@testing-library/svelte";
import { createRawSnippet } from "svelte";
import { describe, expect, test } from "vitest";
import NestBackButton from "./NestBackButton.svelte";

const children = createRawSnippet(() => ({ render: () => "<span>Words</span>" }));

describe("NestBackButton", () => {
    test("renders its element, base class, class hook and rest props", () => {
        const { container } = render(NestBackButton, {
            props: { ...{ label: "Back to all" }, class: "extra", "data-test": "x", children },
        });
        const el = container.querySelector("button.nest-back-button")!;
        expect(el.getAttribute("type")).toBe("button");
        expect(el.getAttribute("aria-label")).toBe("Back to all");
        expect(el.classList.contains("extra")).toBe(true);
        expect(el.getAttribute("data-test")).toBe("x");
        expect(el.textContent!.trim()).toBe("Words");
    });
});
