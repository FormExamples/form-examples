import { render } from "@testing-library/svelte";
import { createRawSnippet, type Component } from "svelte";
import { expect, test } from "vitest";

import Details from "./Details.svelte";

test("in a document with no window it still opens for the page's print", () => {
    const other = document.implementation.createHTMLDocument();
    render(Details as unknown as Component, {
        target: other.body,
        props: {
            summary: "More",
            children: createRawSnippet(() => ({ render: () => "<p>Text</p>" })),
        } as Record<string, unknown>,
    });
    const details = other.querySelector("details")!;
    expect(details.ownerDocument.defaultView).toBeNull();
    window.dispatchEvent(new Event("beforeprint"));
    expect(details.open).toBe(true);
    window.dispatchEvent(new Event("afterprint"));
    expect(details.open).toBe(false);
});
