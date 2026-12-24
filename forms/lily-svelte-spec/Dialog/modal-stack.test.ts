// The modal helper where dialogs nest, mount together, sit in other trees, or run without newer platform features.
import { afterEach, describe, expect, test, vi } from "vitest";

import { backdropDismiss, dialogDismissHandlers, modalDialog } from "./modal";

afterEach(() => {
    vi.unstubAllGlobals();
    document.body.replaceChildren();
});

function dialog(parent: ParentNode = document.body) {
    const node = document.createElement("dialog");
    node.innerHTML = "<button></button>";
    parent.append(node);
    return node;
}

test("an inner dialog that mounted first stays on top and keeps focus", () => {
    const outer = dialog();
    const inner = dialog(outer);
    outer.open = true; // rendered open, so what is inside it can take focus
    const innerModal = modalDialog(inner, true);
    const outerModal = modalDialog(outer, true);
    expect(document.activeElement).toBe(inner.querySelector("button"));
    expect(inner.hasAttribute("inert")).toBe(false);
    innerModal.destroy();
    outerModal.destroy();
});

test("the same dialog opened twice is one modal: closing it gives the page back", () => {
    const page = document.body.appendChild(document.createElement("main"));
    const node = dialog();
    modalDialog(node, true);
    const second = modalDialog(node, true);
    expect(page.hasAttribute("inert")).toBe(true);
    second.destroy();
    expect(page.hasAttribute("inert")).toBe(false);
});

test("a dialog opened again above another gives the other back when it closes", () => {
    const first = dialog();
    const other = dialog();
    modalDialog(first, true);
    const otherModal = modalDialog(other, true);
    const again = modalDialog(first, true);
    expect(other.hasAttribute("inert")).toBe(true);
    again.destroy();
    expect(other.hasAttribute("inert")).toBe(false);
    otherModal.destroy();
});

test("without MutationObserver the page behind is still made inert", () => {
    vi.stubGlobal("MutationObserver", undefined);
    const page = document.body.appendChild(document.createElement("main"));
    const modal = modalDialog(dialog(), true);
    expect(page.hasAttribute("inert")).toBe(true);
    modal.destroy();
    expect(page.hasAttribute("inert")).toBe(false);
});

test("focus inside nested shadow trees comes back to the control that had it", () => {
    const outerHost = document.body.appendChild(document.createElement("div"));
    const outerRoot = outerHost.attachShadow({ mode: "open" });
    const innerHost = outerRoot.appendChild(document.createElement("div"));
    const innerRoot = innerHost.attachShadow({ mode: "open" });
    const opener = innerRoot.appendChild(document.createElement("button"));
    opener.focus();
    const modal = modalDialog(dialog(), true);
    expect(innerRoot.activeElement).toBeNull();
    modal.destroy();
    expect(innerRoot.activeElement).toBe(opener);
});

test("a dialog in a fragment, or in a document with no focus, opens and closes", () => {
    const loose = dialog(document.createDocumentFragment());
    const looseModal = modalDialog(loose, true);
    expect(loose.open).toBe(true);
    // Opening another looks for its place among those open, past the top of the fragment.
    modalDialog(dialog(), true).destroy();
    looseModal.destroy();
    expect(loose.open).toBe(false);

    const empty = document.implementation.createHTMLDocument();
    empty.documentElement.remove();
    const node = empty.createElement("dialog");
    const modal = modalDialog(node, false);
    expect(node.open).toBe(true);
    modal.destroy();
    expect(node.open).toBe(false);
});

test("a key inside a nested dialog belongs to that dialog", () => {
    const outer = dialog();
    const inner = dialog(outer);
    const close = vi.fn();
    const handlers = dialogDismissHandlers(() => ({}), close);
    outer.addEventListener("keydown", (event) =>
        handlers.onkeydown(event as KeyboardEvent & { currentTarget: HTMLDialogElement }),
    );
    const escape = () =>
        new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true });
    inner.querySelector("button")!.dispatchEvent(escape());
    expect(close).not.toHaveBeenCalled();
    outer.querySelector(":scope > button")!.dispatchEvent(escape());
    expect(close).toHaveBeenCalledOnce();
});

describe("backdropDismiss", () => {
    test("a press the browser cancels, such as a scroll, does not count towards a click", () => {
        const node = dialog();
        const close = vi.fn();
        const stop = backdropDismiss(node, { enabled: true, close });
        const at = (type: string) =>
            node.dispatchEvent(new MouseEvent(type, { clientX: 5, clientY: 5, bubbles: true }));
        at("pointerdown");
        at("pointercancel");
        at("click");
        expect(close).not.toHaveBeenCalled();
        at("pointerdown");
        at("click");
        expect(close).toHaveBeenCalledOnce();
        stop.destroy();
    });
});
