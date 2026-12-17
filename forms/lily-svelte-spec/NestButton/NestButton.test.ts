import { render } from "@testing-library/svelte";
import { createRawSnippet } from "svelte";
import { describe, expect, test } from "vitest";
import NestButton from "./NestButton.svelte";

const children = createRawSnippet(() => ({ render: () => "<span>Words</span>" }));

describe("NestButton", () => {
    test("renders its element, base class, class hook and rest props", () => {
        const { container } = render(NestButton, {
            props: { ...{}, class: "extra", "data-test": "x", children },
        });
        const el = container.querySelector("button.nest-button")!;
        expect(el.getAttribute("type")).toBe("button");
        expect(el.classList.contains("extra")).toBe(true);
        expect(el.getAttribute("data-test")).toBe("x");
        expect(el.textContent!.trim()).toBe("Words");
    });
});
