import { render, screen } from "@testing-library/svelte";
import { userEvent, type UserEvent } from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";

import Subject from "./Dialog.svelte";
import { modalDialog } from "./modal";

function textSnippet(text: string) {
    return (($$anchor: Comment) => {
        const node = document.createTextNode(text);
        $$anchor.before(node);
    }) as any;
}

describe("Dialog", () => {
    test("hidden when open is false", () => {
        render(Subject, {
            props: { label: "Confirm", open: false, children: textSnippet("Content") },
        });
        expect(screen.queryByRole("dialog")).toBeNull();
    });

    test("visible when open is true", () => {
        render(Subject, {
            props: { label: "Confirm", open: true, children: textSnippet("Content") },
        });
        expect(screen.getByRole("dialog", { name: "Confirm" })).toBeTruthy();
    });

    test("has aria-label", () => {
        render(Subject, { props: { label: "Settings", open: true, children: textSnippet("C") } });
        expect(screen.getByRole("dialog").getAttribute("aria-label")).toBe("Settings");
    });

    test("has aria-modal when modal", () => {
        render(Subject, {
            props: { label: "D", open: true, modal: true, children: textSnippet("C") },
        });
        expect(screen.getByRole("dialog").getAttribute("aria-modal")).toBe("true");
    });

    test("no aria-modal when non-modal", () => {
        render(Subject, {
            props: { label: "D", open: true, modal: false, children: textSnippet("C") },
        });
        expect(screen.getByRole("dialog").getAttribute("aria-modal")).toBeNull();
    });

    test("renders children", () => {
        render(Subject, {
            props: { label: "D", open: true, children: textSnippet("Hello dialog") },
        });
        expect(screen.getByRole("dialog").textContent).toContain("Hello dialog");
    });

    test("Escape key closes the dialog", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { label: "D", open: true, children: textSnippet("C") } });
        const dialog = screen.getByRole("dialog");
        dialog.focus();
        await user.keyboard("{Escape}");
        expect(screen.queryByRole("dialog")).toBeNull();
    });

    test("passes through attributes", () => {
        render(Subject, {
            props: { label: "D", open: true, "data-testid": "dlg", children: textSnippet("C") },
        });
        expect(screen.getByTestId("dlg")).toBeTruthy();
    });
});

describe("modalDialog action", () => {
    test("update with the same modality is a no-op, and destroy when already closed is safe", () => {
        const dialog = document.createElement("dialog");
        document.body.appendChild(dialog);
        const action = modalDialog(dialog, false);
        expect(dialog.open).toBe(true);
        action.update(false);
        expect(dialog.open).toBe(true);
        dialog.removeAttribute("open");
        action.destroy();
        expect(dialog.open).toBe(false);
        dialog.remove();
    });

    test("handles environments where document is undefined", () => {
        const fake = {
            open: false,
            setAttribute() {
                fake.open = true;
            },
            removeAttribute() {
                fake.open = false;
            },
        };
        const dialog = fake as unknown as HTMLDialogElement;
        vi.stubGlobal("document", undefined);
        try {
            const action = modalDialog(dialog, false);
            expect(dialog.open).toBe(true);
            action.destroy();
            expect(dialog.open).toBe(false);
        } finally {
            vi.unstubAllGlobals();
        }
    });
});

describe("Dialog, from the Roadmaps integration (P85-T19)", () => {
    test("changing the accessible name keeps the dialog open", async () => {
        const { rerender, container } = render(Subject, {
            props: { label: "Edit member", open: true, children: textSnippet("Content") },
        });
        const dialog = container.querySelector("dialog")!;
        expect(dialog.open).toBe(true);
        await rerender({ label: "Golygu aelod" });
        expect(container.querySelector("dialog")).toBe(dialog);
        expect(dialog.open).toBe(true);
        expect(dialog.getAttribute("aria-label")).toBe("Golygu aelod");
    });

    test("dismissible false: Escape and the native cancel request leave it open; the caller closes it", async () => {
        const user = userEvent.setup();
        const { container, rerender } = render(Subject, {
            props: {
                label: "Session expired",
                open: true,
                dismissible: false,
                children: textSnippet("Sign in"),
            },
        });
        const dialog = container.querySelector("dialog")!;
        dialog.focus();
        await user.keyboard("{Escape}");
        expect(container.querySelector("dialog")).toBe(dialog);
        const cancel = new Event("cancel", { cancelable: true });
        dialog.dispatchEvent(cancel);
        expect(cancel.defaultPrevented).toBe(true);
        expect(container.querySelector("dialog")).toBe(dialog);
        await rerender({ open: false });
        expect(container.querySelector("dialog")).toBeNull();
    });

    test("a visible heading names it through aria-labelledby, with no label and no empty aria-label", () => {
        const heading = ($anchor: Comment) => {
            const h = document.createElement("h2");
            h.id = "member-heading";
            h.textContent = "Ychwanegu aelod";
            $anchor.before(h);
        };
        const { container } = render(Subject, {
            props: { open: true, "aria-labelledby": "member-heading", children: heading as never },
        });
        expect(container.querySelector("dialog")!.hasAttribute("aria-label")).toBe(false);
        expect(screen.getByRole("dialog", { name: "Ychwanegu aelod" })).toBeTruthy();
        const empty = render(Subject, {
            props: {
                label: "",
                open: true,
                "aria-labelledby": "member-heading",
                children: textSnippet("x"),
            },
        });
        expect(empty.container.querySelector("dialog")!.hasAttribute("aria-label")).toBe(false);
    });

    test("closing a dialog beneath leaves focus in the dialog on top", async () => {
        const opener = document.createElement("button");
        document.body.append(opener);
        opener.focus();
        const lower = render(Subject, {
            props: { label: "Form", open: true, children: textSnippet("Form") },
        });
        const top = render(Subject, {
            props: { label: "Recovery", open: true, children: textSnippet("Retry") },
        });
        const retry = document.createElement("button");
        top.container.querySelector("dialog")!.append(retry);
        retry.focus();
        await lower.rerender({ open: false });
        expect(document.activeElement).toBe(retry);
        await top.rerender({ open: false });
        opener.remove();
    });

    test("the dialog that closes with focus inside still returns it to the opener", async () => {
        const opener = document.createElement("button");
        document.body.append(opener);
        opener.focus();
        const { container, rerender } = render(Subject, {
            props: { label: "Form", open: true, children: textSnippet("Form") },
        });
        container.querySelector("dialog")!.focus();
        await rerender({ open: false });
        expect(document.activeElement).toBe(opener);
        opener.remove();
    });

    test("a late close event from a dialog already taken out of the page is ignored", async () => {
        const { container, rerender } = render(Subject, {
            props: { label: "Member", open: true, children: textSnippet("Member") },
        });
        const old = container.querySelector("dialog")!;
        await rerender({ open: false });
        await rerender({ open: true, label: "Confirm" });
        const confirm = container.querySelector("dialog")!;
        expect(confirm).not.toBe(old);
        old.dispatchEvent(new Event("close"));
        await Promise.resolve();
        expect(container.querySelector("dialog")).toBe(confirm);
    });
});
