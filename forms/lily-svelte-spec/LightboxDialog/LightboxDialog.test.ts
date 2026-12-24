import { fireEvent, render, screen } from "@testing-library/svelte";
import { describe, expect, test, vi } from "vitest";

import LightboxDialog from "./LightboxDialog.svelte";

function textSnippet(tag: string, text: string) {
    return (($$anchor: Comment) => {
        const el = document.createElement(tag);
        el.textContent = text;
        $$anchor.before(el);
    }) as any;
}

const base = {
    label: "Harbour, photo 2 of 3",
    closeLabel: "Close",
    open: true,
    children: textSnippet("p", "PICTURE"),
};

describe("LightboxDialog", () => {
    test("renders nothing while closed", () => {
        const { container } = render(LightboxDialog, { props: { ...base, open: false } });
        expect(container.querySelector("dialog")).toBeNull();
    });

    test("is a modal dialog named by its label, with the close button first and focused", () => {
        const { container } = render(LightboxDialog, {
            props: { ...base, class: "extra", id: "box", caption: textSnippet("span", "At dawn") },
        });
        const dialog = container.querySelector("dialog")!;
        expect(dialog.className).toBe("lightbox-dialog extra");
        expect(dialog.id).toBe("box");
        expect(dialog.getAttribute("aria-label")).toBe("Harbour, photo 2 of 3");
        expect(dialog.getAttribute("aria-modal")).toBe("true");
        const close = dialog.firstElementChild as HTMLButtonElement;
        expect(close.className).toBe("lightbox-dialog-close");
        expect(close.textContent).toBe("Close");
        expect(document.activeElement).toBe(close);
        expect(dialog.querySelector("figure.lightbox-dialog-figure p")!.textContent).toBe(
            "PICTURE",
        );
        expect(dialog.querySelector("figcaption.lightbox-dialog-caption")!.textContent).toBe(
            "At dawn",
        );
        expect(dialog.querySelector(".lightbox-dialog-previous")).toBeNull();
        expect(dialog.querySelector(".lightbox-dialog-next")).toBeNull();
    });

    test("the close button and Escape close it", async () => {
        const { container } = render(LightboxDialog, { props: base });
        await fireEvent.click(screen.getByRole("button", { name: "Close" }));
        expect(container.querySelector("dialog")).toBeNull();
        const second = render(LightboxDialog, { props: base });
        await fireEvent.keyDown(second.container.querySelector("dialog")!, { key: "Escape" });
        expect(second.container.querySelector("dialog")).toBeNull();
    });

    test("previous and next buttons, and the arrows, call their callbacks", async () => {
        const onPrevious = vi.fn();
        const onNext = vi.fn();
        const { container } = render(LightboxDialog, {
            props: { ...base, previousLabel: "Previous", nextLabel: "Next", onPrevious, onNext },
        });
        await fireEvent.click(screen.getByRole("button", { name: "Previous" }));
        await fireEvent.click(screen.getByRole("button", { name: "Next" }));
        expect(onPrevious).toHaveBeenCalledTimes(1);
        expect(onNext).toHaveBeenCalledTimes(1);
        const dialog = container.querySelector("dialog")!;
        await fireEvent.keyDown(dialog, { key: "ArrowLeft" });
        await fireEvent.keyDown(dialog, { key: "ArrowRight" });
        expect(onPrevious).toHaveBeenCalledTimes(2);
        expect(onNext).toHaveBeenCalledTimes(2);
        await fireEvent.keyDown(dialog, { key: "ArrowRight", altKey: true });
        await fireEvent.keyDown(dialog, { key: "ArrowLeft", metaKey: true });
        await fireEvent.keyDown(dialog, { key: "ArrowUp" });
        expect(onPrevious).toHaveBeenCalledTimes(2);
        expect(onNext).toHaveBeenCalledTimes(2);
    });

    test("right-to-left swaps the arrows", async () => {
        const onPrevious = vi.fn();
        const onNext = vi.fn();
        const { container } = render(LightboxDialog, {
            props: { ...base, previousLabel: "Previous", nextLabel: "Next", onPrevious, onNext },
        });
        const dialog = container.querySelector("dialog")!;
        dialog.style.direction = "rtl";
        await fireEvent.keyDown(dialog, { key: "ArrowLeft" });
        expect(onNext).toHaveBeenCalledTimes(1);
        expect(onPrevious).not.toHaveBeenCalled();
    });

    test("where showModal() has already moved focus inside, it stays where the browser put it", () => {
        // A browser's showModal() focuses the dialog's first focusable element, or one marked autofocus.
        const showModal = vi.fn(function (this: HTMLDialogElement) {
            this.setAttribute("open", "");
            this.querySelector<HTMLElement>(".lightbox-dialog-next")!.focus();
        });
        const close = vi.fn();
        const proto = window.HTMLDialogElement.prototype as any;
        const saved = { showModal: proto.showModal, close: proto.close };
        proto.showModal = showModal;
        proto.close = close;
        try {
            const { container } = render(LightboxDialog, {
                props: { ...base, nextLabel: "Next", onNext: vi.fn() },
            });
            expect(showModal).toHaveBeenCalledTimes(1);
            expect(document.activeElement).toBe(container.querySelector(".lightbox-dialog-next"));
        } finally {
            proto.showModal = saved.showModal;
            proto.close = saved.close;
        }
    });

    test("the dialog's own cancel and close events close it", async () => {
        const { container } = render(LightboxDialog, { props: base });
        const cancel = new Event("cancel", { cancelable: true });
        container.querySelector("dialog")!.dispatchEvent(cancel);
        expect(cancel.defaultPrevented).toBe(true);
        await Promise.resolve();
        expect(container.querySelector("dialog")).toBeNull();
        const second = render(LightboxDialog, { props: base });
        await fireEvent(second.container.querySelector("dialog")!, new Event("close"));
        expect(second.container.querySelector("dialog")).toBeNull();
    });

    test("a key another handler already handled is left alone", async () => {
        const onNext = vi.fn();
        const { container } = render(LightboxDialog, {
            props: { ...base, nextLabel: "Next", onNext },
        });
        const dialog = container.querySelector("dialog")!;
        const handled = (key: string) => {
            const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
            event.preventDefault();
            return event;
        };
        await fireEvent(dialog, handled("ArrowRight"));
        await fireEvent(dialog, handled("Escape"));
        expect(onNext).not.toHaveBeenCalled();
        expect(container.querySelector("dialog")).not.toBeNull();
    });

    test("an arrow without its button does nothing", async () => {
        const onPrevious = vi.fn();
        const { container } = render(LightboxDialog, {
            props: { ...base, nextLabel: "Next", onPrevious },
        });
        const dialog = container.querySelector("dialog")!;
        await fireEvent.keyDown(dialog, { key: "ArrowLeft" });
        expect(onPrevious).not.toHaveBeenCalled();
        expect(container.querySelector("dialog")).not.toBeNull();
    });

    test("a late close event from a dialog already taken out of the page is ignored (P85-T19)", async () => {
        const { container, rerender } = render(LightboxDialog, { props: base });
        const old = container.querySelector("dialog")!;
        await rerender({ ...base, open: false });
        await rerender({ ...base, open: true, label: "Harbour, photo 3 of 3" });
        const current = container.querySelector("dialog")!;
        expect(current).not.toBe(old);
        old.dispatchEvent(new Event("close"));
        await Promise.resolve();
        expect(container.querySelector("dialog")).toBe(current);
    });

    test("a blank navigation label enables neither an unnamed button nor its arrow shortcut", async () => {
        const onNext = vi.fn();
        const onPrevious = vi.fn();
        const { rerender } = render(LightboxDialog, {
            props: { ...base, previousLabel: "  ", nextLabel: " ", onPrevious, onNext },
        });
        const dialog = screen.getByRole("dialog");
        expect(screen.getAllByRole("button")).toHaveLength(1);
        await fireEvent.keyDown(dialog, { key: "ArrowRight" });
        await fireEvent.keyDown(dialog, { key: "ArrowLeft" });
        expect(onNext).not.toHaveBeenCalled();
        expect(onPrevious).not.toHaveBeenCalled();
        await rerender({ nextLabel: "Next" });
        expect(screen.getByRole("button", { name: "Next" })).toBeTruthy();
        await fireEvent.keyDown(dialog, { key: "ArrowRight" });
        expect(onNext).toHaveBeenCalledTimes(1);
    });
    test("caption editors and modified arrows keep their keys, including in RTL", async () => {
        const onNext = vi.fn();
        const onPrevious = vi.fn();
        render(LightboxDialog, {
            props: {
                ...base,
                previousLabel: "Previous",
                nextLabel: "Next",
                onPrevious,
                onNext,
                caption: textSnippet("textarea", "Image description"),
            },
        });
        const dialog = screen.getByRole("dialog");
        dialog.style.direction = "rtl";
        const editor = screen.getByRole("textbox");
        expect(await fireEvent.keyDown(editor, { key: "ArrowLeft" })).toBe(true);
        for (const modifier of ["ctrlKey", "shiftKey", "altKey", "metaKey", "isComposing"]) {
            expect(await fireEvent.keyDown(dialog, { key: "ArrowRight", [modifier]: true })).toBe(
                true,
            );
        }
        expect(onNext).not.toHaveBeenCalled();
        expect(onPrevious).not.toHaveBeenCalled();
        await fireEvent.keyDown(dialog, { key: "ArrowLeft" });
        expect(onNext).toHaveBeenCalledTimes(1);
        await fireEvent.keyDown(dialog, { key: "ArrowRight" });
        expect(onPrevious).toHaveBeenCalledTimes(1);
    });
});
