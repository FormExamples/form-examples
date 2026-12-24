import { render, screen } from "@testing-library/svelte";
import { userEvent, type UserEvent } from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";

import Subject from "./InlineEditForm.svelte";

function buttonSnippet(label: string) {
    return (($$anchor: Comment) => {
        const btn = document.createElement("button");
        btn.type = "submit";
        btn.textContent = label;
        $$anchor.before(btn);
    }) as any;
}

function textSnippet(text: string) {
    return (($$anchor: Comment) => {
        const node = document.createTextNode(text);
        $$anchor.before(node);
    }) as any;
}

describe("InlineEditForm", () => {
    test("hidden when not editing", () => {
        render(Subject, {
            props: { label: "Edit", editing: false, children: textSnippet("Form") },
        });
        expect(screen.queryByRole("form")).toBeNull();
    });

    test("visible when editing", () => {
        render(Subject, { props: { label: "Edit", editing: true, children: textSnippet("Form") } });
        expect(screen.getByRole("form", { name: "Edit" })).toBeTruthy();
    });

    test("renders children", () => {
        render(Subject, {
            props: { label: "Edit", editing: true, children: textSnippet("My form") },
        });
        expect(screen.getByRole("form").textContent).toContain("My form");
    });

    test("calls onsubmit on form submit", async () => {
        const user: UserEvent = userEvent.setup();
        const handleSubmit = vi.fn();
        render(Subject, {
            props: {
                label: "Edit",
                editing: true,
                onsubmit: handleSubmit,
                children: buttonSnippet("Save"),
            },
        });

        await user.click(screen.getByRole("button", { name: "Save" }));
        expect(handleSubmit).toHaveBeenCalledOnce();
    });

    test("calls oncancel on Escape", async () => {
        const user: UserEvent = userEvent.setup();
        const handleCancel = vi.fn();
        render(Subject, {
            props: {
                label: "Edit",
                editing: true,
                oncancel: handleCancel,
                children: textSnippet("Form"),
            },
        });

        screen.getByRole("form").focus();
        await user.keyboard("{Escape}");
        expect(handleCancel).toHaveBeenCalledOnce();
    });

    test("passes through attributes", () => {
        render(Subject, {
            props: {
                label: "Edit",
                editing: true,
                "data-testid": "ef",
                children: textSnippet("C"),
            },
        });
        expect(screen.getByTestId("ef")).toBeTruthy();
    });

    test("ignores non-Escape keys while editing", async () => {
        const user: UserEvent = userEvent.setup();
        const handleCancel = vi.fn();
        render(Subject, {
            props: {
                label: "Edit",
                editing: true,
                oncancel: handleCancel,
                children: textSnippet("Form"),
            },
        });

        screen.getByRole("form").focus();
        await user.keyboard("a");
        expect(handleCancel).not.toHaveBeenCalled();
        expect(screen.getByRole("form")).toBeTruthy();
    });

    // P84-T4: an Escape a nested widget already handled (a combobox closing its list) is not a cancel.
    test("does not cancel on an Escape a nested widget handled", () => {
        const handleCancel = vi.fn();
        render(Subject, {
            props: {
                label: "Edit",
                editing: true,
                oncancel: handleCancel,
                children: textSnippet("Form"),
            },
        });
        const form = screen.getByRole("form");
        const nested = document.createElement("input");
        form.append(nested);
        nested.addEventListener("keydown", (event) => event.preventDefault());
        nested.dispatchEvent(
            new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }),
        );
        expect(handleCancel).not.toHaveBeenCalled();
        expect(screen.getByRole("form")).toBeTruthy();
    });

    // P96-T16: inline creation keeps the form open after a submit, so the caller can start a fresh draft in the same
    // field, or keep a rejected value as typed.
    test("closes on submit by default", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, {
            props: { label: "Edit", editing: true, children: buttonSnippet("Save") },
        });
        await user.click(screen.getByRole("button", { name: "Save" }));
        expect(screen.queryByRole("form")).toBeNull();
    });

    test("closeOnSubmit false keeps the form and its field after a submit", async () => {
        const user: UserEvent = userEvent.setup();
        const handleSubmit = vi.fn();
        render(Subject, {
            props: {
                label: "Add",
                editing: true,
                closeOnSubmit: false,
                onsubmit: handleSubmit,
                children: buttonSnippet("Add"),
            },
        });
        const form = screen.getByRole("form", { name: "Add" });
        await user.click(screen.getByRole("button", { name: "Add" }));
        expect(handleSubmit).toHaveBeenCalledOnce();
        expect(screen.getByRole("form", { name: "Add" })).toBe(form);
    });

    test("closeOnSubmit false still cancels on Escape", async () => {
        const user: UserEvent = userEvent.setup();
        const handleCancel = vi.fn();
        render(Subject, {
            props: {
                label: "Add",
                editing: true,
                closeOnSubmit: false,
                oncancel: handleCancel,
                children: textSnippet("Form"),
            },
        });
        screen.getByRole("form").focus();
        await user.keyboard("{Escape}");
        expect(handleCancel).toHaveBeenCalledOnce();
        expect(screen.queryByRole("form")).toBeNull();
    });

    test("a canceled submit keeps the draft open and skips saving", async () => {
        const save = vi.fn();
        render(Subject, {
            props: {
                editing: true,
                label: "Edit",
                children: buttonSnippet("Save"),
                onsubmit: save,
            },
        });
        const form = screen.getByRole("form");
        form.addEventListener("submit", (event) => event.preventDefault(), {
            once: true,
            capture: true,
        });
        const user = userEvent.setup();
        await user.click(screen.getByRole("button"));
        expect(save).not.toHaveBeenCalled();
        expect(form.isConnected).toBe(true);
        await user.click(screen.getByRole("button"));
        expect(save).toHaveBeenCalledOnce();
        expect(form.isConnected).toBe(false);
    });
    test("Escape respects composition and a consumer veto before closing the editor", () => {
        const oncancel = vi.fn();
        const onkeydown = vi.fn((event: KeyboardEvent) => {
            if (event.shiftKey) event.preventDefault();
        });
        render(Subject, {
            props: {
                editing: true,
                label: "Edit",
                children: buttonSnippet("Save"),
                onkeydown,
                oncancel,
            },
        });
        const button = screen.getByRole("button");
        const escape = (init: KeyboardEventInit = {}) =>
            button.dispatchEvent(
                new KeyboardEvent("keydown", {
                    bubbles: true,
                    cancelable: true,
                    key: "Escape",
                    ...init,
                }),
            );
        escape({ isComposing: true });
        escape({ keyCode: 229 });
        escape({ shiftKey: true });
        expect(oncancel).not.toHaveBeenCalled();
        expect(escape()).toBe(false);
        expect(onkeydown).toHaveBeenCalledTimes(4);
        expect(oncancel).toHaveBeenCalledOnce();
    });
});
