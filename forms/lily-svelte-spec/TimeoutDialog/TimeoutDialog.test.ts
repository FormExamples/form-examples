import { describe, it, expect } from "vitest";
import { render } from "@testing-library/svelte";
import { createRawSnippet, flushSync, tick } from "svelte";
import TimeoutDialog from "./TimeoutDialog.svelte";
import TimeoutDialogTestHost from "./TimeoutDialogTestHost.svelte";
import { isTopModal } from "../Dialog/modal";

function textSnippet(text: string) {
    return createRawSnippet(() => ({
        render: () => `<span>${text}</span>`,
    }));
}

describe("TimeoutDialog", () => {
    it("renders with class", () => {
        const { container } = render(TimeoutDialog, {
            props: { label: "Test", children: textSnippet("content") },
        });
        const el = container.querySelector(".timeout-dialog");
        expect(el).toBeTruthy();
    });

    it("opens when open becomes true and closes when it becomes false", async () => {
        const { container, rerender } = render(TimeoutDialog, {
            props: { label: "Session about to expire", open: false, children: textSnippet("Soon") },
        });
        const dialog = container.querySelector("dialog") as HTMLDialogElement;
        expect(dialog.open).toBe(false);
        await rerender({ open: true });
        expect(dialog.open).toBe(true);
        await rerender({ open: false });
        expect(dialog.open).toBe(false);
    });
});

// P0 (2026-12-15): Escape closed the native dialog but left `open` true, so the next session warning never opened.
describe("TimeoutDialog keeps open in step with the dialog", () => {
    it("a native close writes open back to false, calls onclose, and the next warning opens it again", async () => {
        const closes: Event[] = [];
        const { container, rerender } = render(TimeoutDialog, {
            props: {
                label: "Session about to expire",
                open: true,
                onclose: (e: Event) => closes.push(e),
                children: textSnippet("Soon"),
            },
        });
        const dialog = container.querySelector("dialog") as HTMLDialogElement;
        expect(dialog.open).toBe(true);
        dialog.removeAttribute("open"); // jsdom has no close(); a browser closes it on Escape
        dialog.dispatchEvent(new Event("close"));
        expect(closes).toHaveLength(1);
        expect(dialog.open).toBe(false);
        await rerender({ open: false });
        await rerender({ open: true });
        expect(dialog.open).toBe(true);
    });

    it("a late close event leaves a warning that is shown again", () => {
        const closes: Event[] = [];
        const { container } = render(TimeoutDialog, {
            props: {
                label: "x",
                open: true,
                onclose: (e: Event) => closes.push(e),
                children: textSnippet("x"),
            },
        });
        const dialog = container.querySelector("dialog") as HTMLDialogElement;
        dialog.dispatchEvent(new Event("close")); // from the close before; the dialog is open again
        flushSync();
        expect(closes).toHaveLength(0);
        expect(dialog.open).toBe(true);
    });

    it("ignores a close event from a dialog no longer in the page", () => {
        const closes: Event[] = [];
        const { container } = render(TimeoutDialog, {
            props: {
                label: "x",
                open: true,
                onclose: (e: Event) => closes.push(e),
                children: textSnippet("x"),
            },
        });
        const dialog = container.querySelector("dialog") as HTMLDialogElement;
        dialog.remove();
        dialog.dispatchEvent(new Event("close"));
        expect(closes).toHaveLength(0);
    });
});

it("a bound parent's open becomes false when the dialog closes itself, and its next warning reopens it", async () => {
    const { container, getByTestId, getByText } = render(TimeoutDialogTestHost);
    const dialog = container.querySelector("dialog") as HTMLDialogElement;
    expect(dialog.open).toBe(true);
    dialog.removeAttribute("open");
    dialog.dispatchEvent(new Event("close"));
    await tick();
    expect(getByTestId("parent-open").textContent).toBe("false");
    getByText("warn").click();
    await tick();
    expect(getByTestId("parent-open").textContent).toBe("true");
    expect(dialog.open).toBe(true);
});

describe("TimeoutDialog name and Escape (the Roadmaps audit, 2026-12-16)", () => {
    it("renders no empty aria-label, so aria-labelledby names it", () => {
        const { container } = render(TimeoutDialog, {
            props: { label: "", "aria-labelledby": "t", children: textSnippet("content") },
        });
        const el = container.querySelector(".timeout-dialog")!;
        expect(el.hasAttribute("aria-label")).toBe(false);
        expect(el.getAttribute("aria-labelledby")).toBe("t");
    });

    it("rest props come last, so the consumer can override an attribute", () => {
        const { container } = render(TimeoutDialog, {
            props: { label: "Session", role: "dialog", children: textSnippet("content") },
        });
        expect(container.querySelector(".timeout-dialog")!.getAttribute("role")).toBe("dialog");
    });

    it("dismissible false: the cancel request (Escape) is refused", () => {
        const { container } = render(TimeoutDialog, {
            props: {
                label: "Session",
                open: true,
                dismissible: false,
                children: textSnippet("content"),
            },
        });
        const cancel = new Event("cancel", { cancelable: true });
        container.querySelector(".timeout-dialog")!.dispatchEvent(cancel);
        expect(cancel.defaultPrevented).toBe(true);
    });

    it("by default the cancel request is allowed", () => {
        const { container } = render(TimeoutDialog, {
            props: { label: "Session", open: true, children: textSnippet("content") },
        });
        const cancel = new Event("cancel", { cancelable: true });
        container.querySelector(".timeout-dialog")!.dispatchEvent(cancel);
        expect(cancel.defaultPrevented).toBe(false);
    });
});

// tasks.md P87-T14: TimeoutDialog opens through the shared modal engine.
describe("TimeoutDialog on the shared modal engine", () => {
    it("moves focus in, is the top modal while open, and hands focus back when it closes", async () => {
        const before = document.createElement("button");
        before.textContent = "Working here";
        document.body.append(before);
        before.focus();
        const { container, rerender } = render(TimeoutDialog, {
            props: {
                label: "Session about to expire",
                open: false,
                children: createRawSnippet(() => ({
                    render: () => "<div><button>Stay signed in</button></div>",
                })),
            },
        });
        const dialog = container.querySelector("dialog") as HTMLDialogElement;
        await rerender({ open: true });
        expect(document.activeElement?.textContent).toBe("Stay signed in");
        expect(isTopModal(dialog)).toBe(true);
        await rerender({ open: false });
        expect(document.activeElement).toBe(before);
        before.remove();
    });

    it("a native cancel listener cannot accidentally make a locked warning dismissible", () => {
        let calls = 0;
        const { container } = render(TimeoutDialog, {
            props: {
                open: true,
                label: "Session",
                dismissible: false,
                oncancel: () => {
                    calls++;
                },
                children: textSnippet("Soon"),
            },
        });
        const dialog = container.querySelector("dialog")!;
        expect(dialog.dispatchEvent(new Event("cancel", { cancelable: true }))).toBe(false);
        expect(calls).toBe(1);
        expect(dialog.open).toBe(true);
    });
    it("a warning without any actions can receive focus", () => {
        const { container } = render(TimeoutDialog, {
            props: { open: true, label: "Session", children: textSnippet("Soon") },
        });
        expect(document.activeElement).toBe(container.querySelector("dialog"));
    });
});
