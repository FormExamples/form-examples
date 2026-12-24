import { createEvent, fireEvent, render } from "@testing-library/svelte";
import type { Component } from "svelte";
import { afterEach, expect, test, vi } from "vitest";

import FileUpload from "./FileUpload.svelte";

afterEach(() => vi.unstubAllGlobals());

test("without DataTransfer, dropping two files on a single-file upload reports a list of the first", async () => {
    vi.stubGlobal("DataTransfer", undefined);
    const onchange = vi.fn();
    const { container } = render(FileUpload as unknown as Component, {
        props: { label: "Upload", dropZone: true, onchange } as Record<string, unknown>,
    });
    const zone = container.querySelector(".file-upload")!;
    const files = [new File(["a"], "a.txt"), new File(["b"], "b.txt")];
    const event = createEvent.drop(zone);
    Object.defineProperty(event, "dataTransfer", { value: { files, types: ["Files"] } });
    await fireEvent(zone, event);
    const list = onchange.mock.calls[0][0] as FileList;
    expect(list).toHaveLength(1);
    expect(list.item(0)).toBe(files[0]);
    expect(list.item(1)).toBeNull();
});

test("a click the consumer cancels opens no picker", async () => {
    const { container } = render(FileUpload as unknown as Component, {
        props: { label: "Upload" } as Record<string, unknown>,
    });
    const opened = vi.spyOn(container.querySelector("input")!, "click");
    container.addEventListener("click", (event) => event.preventDefault(), {
        capture: true,
        once: true,
    });
    await fireEvent.click(container.querySelector("button")!);
    expect(opened).not.toHaveBeenCalled();
    await fireEvent.click(container.querySelector("button")!);
    expect(opened).toHaveBeenCalledOnce();
});
