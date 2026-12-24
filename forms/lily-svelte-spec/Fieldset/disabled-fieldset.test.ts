// A disabled fieldset disables every control inside it, including composite controls that know nothing of the fieldset.
import { createEvent, fireEvent, render } from "@testing-library/svelte";
import { createRawSnippet, type Component } from "svelte";
import { afterEach, expect, test, vi } from "vitest";

import BodyMap from "../BodyMap/BodyMap.svelte";
import ClipboardCopyButton from "../ClipboardCopyButton/ClipboardCopyButton.svelte";
import FileUpload from "../FileUpload/FileUpload.svelte";
import PinInputDiv from "../PinInputDiv/PinInputDiv.svelte";
import TagInputDiv from "../TagInputDiv/TagInputDiv.svelte";
import ToggleButton from "../ToggleButton/ToggleButton.svelte";

afterEach(() => document.body.replaceChildren());

function inside(component: unknown, props: Record<string, unknown>) {
    const target = document.createElement("fieldset");
    target.disabled = true;
    document.body.append(target);
    render(component as Component, { target, props });
    return target;
}
/** A paste carrying text; jsdom has no clipboard. */
function paste(target: Element, text: string) {
    const event = createEvent.paste(target);
    Object.defineProperty(event, "clipboardData", { value: { getData: () => text } });
    return fireEvent(target, event);
}

test("ToggleButton keeps its state", async () => {
    const onclick = vi.fn();
    const button = inside(ToggleButton, { label: "Bold", onclick }).querySelector("button")!;
    await fireEvent.click(button);
    expect(button.getAttribute("aria-pressed")).toBe("false");
    expect(onclick).not.toHaveBeenCalled();
});

test("ClipboardCopyButton copies nothing", async () => {
    const copy = vi.fn();
    const button = inside(ClipboardCopyButton, { label: "Copy", copy }).querySelector("button")!;
    await fireEvent.click(button);
    expect(copy).not.toHaveBeenCalled();
});

test("BodyMap ignores a press on the drawing", async () => {
    let selected: string[] = [];
    const root = inside(BodyMap, {
        label: "Where does it hurt?",
        get selected() {
            return selected;
        },
        set selected(next) {
            selected = next;
        },
        disabled: true,
        regions: [{ id: "head", label: "Head" }],
        children: createRawSnippet(() => ({ render: () => '<i data-region="head"></i>' })),
    });
    await fireEvent.click(root.querySelector("[data-region]")!);
    // Nor does a change a script dispatches count as a choice.
    await fireEvent.change(root.querySelector("input")!);
    expect(root.querySelector("input")!.checked).toBe(false);
    expect(selected).toEqual([]);
});

test("FileUpload opens no picker and reports no files", async () => {
    const onchange = vi.fn();
    const root = inside(FileUpload, { label: "Upload", onchange });
    const input = root.querySelector("input")!;
    const opened = vi.spyOn(input, "click");
    await fireEvent.click(root.querySelector("button")!);
    await fireEvent.change(input);
    expect(opened).not.toHaveBeenCalled();
    expect(onchange).not.toHaveBeenCalled();
});

test("TagInputDiv takes no pasted tags", async () => {
    const onadd = vi.fn();
    const input = inside(TagInputDiv, { label: "Tags", onadd }).querySelector("input")!;
    expect(await paste(input, "one, two")).toBe(true);
    expect(onadd).not.toHaveBeenCalled();
});

test("PinInputDiv takes neither a paste nor a key", async () => {
    const input = inside(PinInputDiv, { label: "PIN", value: "1234" }).querySelector("input")!;
    expect(await paste(input, "9")).toBe(true);
    expect(await fireEvent.keyDown(input, { key: "Backspace" })).toBe(true);
    expect(input.value).toBe("1");
});
