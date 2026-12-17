import { render, screen } from "@testing-library/svelte";
import { describe, expect, test } from "vitest";

import Subject from "./InsetText.svelte";

function textSnippet(text: string) {
    return (($$anchor: Comment) => {
        const node = document.createTextNode(text);
        $$anchor.before(node);
    }) as any;
}

describe("InsetText", () => {
    test("renders with note role", () => {
        render(Subject, { props: { children: textSnippet("Important") } });
        expect(screen.getByRole("note")).toBeTruthy();
    });

    test("renders children", () => {
        render(Subject, { props: { children: textSnippet("8 weeks to process") } });
        expect(screen.getByRole("note").textContent).toContain("8 weeks to process");
    });

    test("role={undefined} removes the note role (tasks.md P85-T26)", () => {
        const { container } = render(Subject, {
            props: { role: undefined, children: textSnippet("Static aside") },
        });
        const root = container.querySelector(".inset-text")!;
        expect(root.hasAttribute("role")).toBe(false);
        expect(root.textContent).toContain("Static aside");
    });

    test("passes through attributes", () => {
        render(Subject, { props: { "data-testid": "it", children: textSnippet("C") } });
        expect(screen.getByTestId("it")).toBeTruthy();
    });
});
