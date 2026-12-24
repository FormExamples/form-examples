import { render } from "@testing-library/svelte";
import { createRawSnippet, type Component } from "svelte";
import { expect, test, vi } from "vitest";

import Field from "./Field.svelte";

test("a wrapper with its own role keeps its description; the control does not repeat it", () => {
    const described = vi.fn();
    const children = createRawSnippet((field: () => { describedBy?: string }) => {
        described(field().describedBy);
        return { render: () => "<input />" };
    });
    const show = (props: Record<string, unknown>) =>
        render(Field as unknown as Component, {
            props: { label: "Dose", "aria-describedby": "note", children, ...props } as Record<
                string,
                unknown
            >,
        }).container.querySelector(".field")!;
    expect(show({ role: "group" }).getAttribute("aria-describedby")).toBe("note");
    expect(described).toHaveBeenLastCalledWith(undefined);
    expect(show({}).hasAttribute("aria-describedby")).toBe(false);
    expect(described).toHaveBeenLastCalledWith("note");
});
