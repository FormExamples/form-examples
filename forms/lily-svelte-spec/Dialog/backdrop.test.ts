// Opt-in closeOnBackdrop for Dialog and Drawer (tasks.md P85-T16): a press and click on the backdrop (the <dialog>
// itself, outside its box) closes it; a click inside, a selection dragged from inside to outside, and the default
// (off) do not; dismissible={false} wins.
import { fireEvent, render } from "@testing-library/svelte";
import { createRawSnippet, type Component } from "svelte";
import { afterEach, describe, expect, test } from "vitest";
import Dialog from "./Dialog.svelte";
import Drawer from "../Drawer/Drawer.svelte";

afterEach(() => {
    document.body.innerHTML = "";
});

const content = createRawSnippet(() => ({
    render: () => '<p><button type="button">Inside</button></p>',
}));

function setup(component: Component<Record<string, unknown>>, props: Record<string, unknown>) {
    const result = render(component, {
        props: { label: "Edit", open: true, children: content, ...props },
    });
    const dialog = result.container.querySelector("dialog")!;
    dialog.getBoundingClientRect = () =>
        ({
            left: 100,
            top: 100,
            right: 300,
            bottom: 300,
            width: 200,
            height: 200,
            x: 100,
            y: 100,
        }) as DOMRect;
    return { ...result, dialog };
}
const at = (x: number, y: number) => ({ clientX: x, clientY: y });
async function press(target: Element, x: number, y: number) {
    await fireEvent.pointerDown(target, at(x, y));
    await fireEvent.click(target, at(x, y));
}

describe.each([
    ["Dialog", Dialog],
    ["Drawer", Drawer],
] as [string, Component<Record<string, unknown>>][])("%s", (_name, component) => {
    test("with closeOnBackdrop, a click on the backdrop closes it", async () => {
        const { dialog, container } = setup(component, { closeOnBackdrop: true });
        await press(dialog, 20, 20);
        expect(container.querySelector("dialog")).toBeNull();
    });

    test("a click inside the box, on the dialog or a child, does not close it", async () => {
        const { dialog, container } = setup(component, { closeOnBackdrop: true });
        await press(dialog, 150, 150);
        await press(dialog.querySelector("button")!, 150, 150);
        expect(container.querySelector("dialog")).not.toBeNull();
    });

    test("a press inside released on the backdrop (a text selection) does not close it", async () => {
        const { dialog, container } = setup(component, { closeOnBackdrop: true });
        await fireEvent.pointerDown(dialog.querySelector("p")!, at(150, 150));
        await fireEvent.click(dialog, at(20, 20));
        expect(container.querySelector("dialog")).not.toBeNull();
    });

    test("off by default: a backdrop click leaves it open", async () => {
        const { dialog, container } = setup(component, {});
        await press(dialog, 20, 20);
        expect(container.querySelector("dialog")).not.toBeNull();
    });
});

test("Dialog: dismissible={false} keeps it open even with closeOnBackdrop", async () => {
    const { dialog, container } = setup(Dialog as Component<Record<string, unknown>>, {
        closeOnBackdrop: true,
        dismissible: false,
    });
    await press(dialog, 20, 20);
    expect(container.querySelector("dialog")).not.toBeNull();
});
