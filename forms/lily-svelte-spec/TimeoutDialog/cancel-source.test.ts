import { fireEvent, render } from "@testing-library/svelte";
import { createRawSnippet, type Component } from "svelte";
import { expect, test, vi } from "vitest";

import TimeoutDialog from "./TimeoutDialog.svelte";

test("a cancel from something inside, such as a file picker, is not the dialog's own", () => {
    const oncancel = vi.fn();
    const { container } = render(TimeoutDialog as unknown as Component, {
        props: {
            label: "Session ending",
            open: true,
            dismissible: false,
            oncancel,
            children: createRawSnippet(() => ({ render: () => '<input type="file" />' })),
        } as Record<string, unknown>,
    });
    const cancel = () => new Event("cancel", { bubbles: true, cancelable: true });
    const inner = cancel();
    container.querySelector("input")!.dispatchEvent(inner);
    expect(inner.defaultPrevented).toBe(false);
    const own = cancel();
    container.querySelector("dialog")!.dispatchEvent(own);
    expect(own.defaultPrevented).toBe(true);
    expect(oncancel).toHaveBeenCalledTimes(2);
});
