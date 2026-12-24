import { fireEvent, render } from "@testing-library/svelte";
import type { Component } from "svelte";
import { expect, test, vi } from "vitest";

import ChatComposer from "./ChatComposer.svelte";

test("a script that submits an empty message sends nothing and loads no page", async () => {
    const onSend = vi.fn();
    const { container, rerender } = render(ChatComposer as unknown as Component, {
        props: { label: "Message", sendLabel: "Send", stopLabel: "Stop", onSend } as Record<
            string,
            unknown
        >,
    });
    const form = container.querySelector("form")!;
    expect(await fireEvent.submit(form)).toBe(false);
    expect(onSend).not.toHaveBeenCalled();
    await rerender({ value: "Hello" });
    await fireEvent.submit(form);
    expect(onSend).toHaveBeenCalledExactlyOnceWith("Hello");
});
