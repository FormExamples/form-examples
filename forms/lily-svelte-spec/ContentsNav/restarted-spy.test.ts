import { render } from "@testing-library/svelte";
import { createRawSnippet, type Component } from "svelte";
import { expect, test, vi } from "vitest";

import ContentsNav from "./ContentsNav.svelte";

test("a new offset that leaves the same section current is not reported as a change", async () => {
    const section = document.createElement("section");
    section.id = "one";
    document.body.append(section);
    const onActiveChange = vi.fn();
    const { rerender } = render(ContentsNav as unknown as Component, {
        props: {
            label: "Contents",
            spy: true,
            onActiveChange,
            children: createRawSnippet(() => ({ render: () => '<a href="#one">One</a>' })),
        } as Record<string, unknown>,
    });
    expect(onActiveChange).toHaveBeenCalledExactlyOnceWith("one");
    await rerender({ offset: 20 });
    expect(onActiveChange).toHaveBeenCalledOnce();
    section.remove();
});
