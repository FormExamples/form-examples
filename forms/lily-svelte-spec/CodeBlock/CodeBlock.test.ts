import { render, screen } from "@testing-library/svelte";
import { describe, expect, test } from "vitest";
import { createRawSnippet } from "svelte";
import CodeBlock from "./CodeBlock.svelte";

describe("CodeBlock", () => {
    test("renders with content", () => {
        render(CodeBlock, { props: { label: "Test" } as any });
        const el = screen.getByLabelText("Test");
        expect(el).toBeTruthy();
        expect(el.getAttribute("class")).toContain("code-block");
    });

    test("omits role when label is not provided", () => {
        const { container } = render(CodeBlock, { props: {} as any });
        expect(container.querySelector(".code-block")?.hasAttribute("role")).toBe(false);
    });
});

// Reported 2026-12-15: the template's newline and indent around the children rendered inside the <pre>.
test("adds no whitespace of its own inside the pre", () => {
    const { container } = render(CodeBlock, {
        props: { children: createRawSnippet(() => ({ render: () => "<code>one</code>" })) },
    });
    const pre = container.querySelector("pre.code-block") as HTMLPreElement;
    expect(pre.innerHTML.replace(/<!---->/g, "")).toBe("<code>one</code>");
});
