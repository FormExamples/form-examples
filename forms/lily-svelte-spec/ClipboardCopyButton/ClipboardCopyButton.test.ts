import { fireEvent, render, screen, waitFor } from "@testing-library/svelte";
import { userEvent, type UserEvent } from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import { createRawSnippet } from "svelte";

import Subject from "./ClipboardCopyButton.svelte";

// Helper: mock navigator.clipboard.writeText for the duration of a test.
function mockClipboard(impl?: (text: string) => Promise<void>) {
    const writeText = vi.fn<(text: string) => Promise<void>>(impl ?? (() => Promise.resolve()));
    Object.defineProperty(navigator, "clipboard", {
        value: { writeText },
        writable: true,
        configurable: true,
    });
    return writeText;
}

describe("ClipboardCopyButton", () => {
    test("Enter and Space each copy once without moving focus or changing the name", async () => {
        render(Subject, { props: { label: "Copy", text: "sample" } });
        const button = screen.getByRole("button");
        const user = userEvent.setup();
        const write = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined);
        await user.tab();
        expect(document.activeElement).toBe(button);
        await user.keyboard("{Enter}");
        expect(write).toHaveBeenCalledOnce();
        await user.keyboard(" ");
        expect(write.mock.calls).toEqual([["sample"], ["sample"]]);
        expect(document.activeElement).toBe(button);
        expect(button.getAttribute("aria-label")).toBe("Copy");
        write.mockRestore();
    });

    test("invalid feedback duration fails before requesting or writing text", async () => {
        const write = mockClipboard();
        const copy = vi.fn(() => "sample");
        const failed = vi.fn();
        render(Subject, { props: { label: "Copy", copy, duration: Infinity, onerror: failed } });
        await fireEvent.click(screen.getByRole("button"));
        expect(copy).not.toHaveBeenCalled();
        expect(write).not.toHaveBeenCalled();
        expect(failed).toHaveBeenCalledOnce();
    });

    test("renders as a button", () => {
        mockClipboard();
        render(Subject, { props: { text: "hello", label: "Copy" } });
        expect(screen.getByRole("button", { name: "Copy" })).toBeTruthy();
    });

    test("has aria-label", () => {
        mockClipboard();
        render(Subject, { props: { text: "hello", label: "Copy text" } });
        expect(screen.getByRole("button").getAttribute("aria-label")).toBe("Copy text");
    });

    test("copies text to clipboard on click", async () => {
        const writeText = mockClipboard();
        const handleSuccess = vi.fn();
        render(Subject, {
            props: {
                text: "copied text",
                label: "Copy",
                onsuccess: handleSuccess,
            },
        });

        screen.getByRole("button").click();
        await vi.waitFor(() => {
            expect(writeText).toHaveBeenCalledWith("copied text");
        });
        await vi.waitFor(() => {
            expect(handleSuccess).toHaveBeenCalledOnce();
        });
    });

    test("sets data-copied on success", async () => {
        mockClipboard();
        render(Subject, { props: { text: "test", label: "Copy" } });
        const button = screen.getByRole("button");

        button.click();
        await vi.waitFor(() => {
            expect(button.getAttribute("data-copied")).toBe("true");
        });
    });

    test("calls onerror on failure", async () => {
        const error = new Error("fail");
        mockClipboard(() => Promise.reject(error));

        const handleError = vi.fn();
        render(Subject, {
            props: {
                text: "test",
                label: "Copy",
                onerror: handleError,
            },
        });

        screen.getByRole("button").click();
        await vi.waitFor(() => {
            expect(handleError).toHaveBeenCalledWith(error);
        });
    });

    test("is focusable via keyboard", async () => {
        mockClipboard();
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { text: "test", label: "Copy" } });
        await user.tab();
        expect(document.activeElement).toBe(screen.getByRole("button"));
    });

    test("passes through additional HTML attributes", () => {
        mockClipboard();
        render(Subject, {
            props: { text: "test", label: "Copy", "data-testid": "clip" },
        });
        expect(screen.getByTestId("clip")).toBeTruthy();
    });

    test("data-copied clears two seconds after a copy", async () => {
        mockClipboard();
        vi.useFakeTimers();
        try {
            render(Subject, { props: { text: "test", label: "Copy" } });
            const button = screen.getByRole("button");
            button.click();
            await vi.advanceTimersByTimeAsync(0);
            expect(button.getAttribute("data-copied")).toBe("true");
            await vi.advanceTimersByTimeAsync(1999);
            expect(button.getAttribute("data-copied")).toBe("true");
            await vi.advanceTimersByTimeAsync(1);
            expect(button.getAttribute("data-copied")).not.toBe("true");
        } finally {
            vi.useRealTimers();
        }
    });

    test("renders the consumer's content inside the button", () => {
        render(Subject, {
            props: {
                text: "x",
                label: "Copy link",
                children: createRawSnippet(() => ({ render: () => "<span>Copy</span>" })),
            },
        });
        expect(screen.getByRole("button", { name: "Copy link" }).textContent).toBe("Copy");
    });

    test("an older provider cannot overwrite a newer copy", async () => {
        const write = mockClipboard();
        let finish!: (text: string) => void;
        const slow = new Promise<string>((resolve) => {
            finish = resolve;
        });
        const copy = vi.fn<() => Promise<string> | string>(() => "new").mockReturnValueOnce(slow);
        const done = vi.fn();
        render(Subject, { props: { label: "Copy", copy, onsuccess: done } });
        const button = screen.getByRole("button");
        fireEvent.click(button);
        fireEvent.click(button);
        await waitFor(() => expect(done).toHaveBeenCalledOnce());
        finish("old");
        await slow;
        expect(write).toHaveBeenCalledExactlyOnceWith("new");
        expect(button.getAttribute("data-copied")).toBe("true");
    });
    test("removing the button discards a pending copy before writing", async () => {
        const write = mockClipboard();
        let finish!: (text: string) => void;
        const slow = new Promise<string>((resolve) => {
            finish = resolve;
        });
        const { unmount } = render(Subject, { props: { label: "Copy", copy: () => slow } });
        fireEvent.click(screen.getByRole("button"));
        unmount();
        finish("old");
        await slow;
        expect(write).not.toHaveBeenCalled();
    });
    test("a stale write failure does not select the fallback or clear the latest success", async () => {
        let fail!: (error: Error) => void;
        const pending = new Promise<void>((_, reject) => {
            fail = reject;
        });
        mockClipboard().mockReturnValueOnce(pending);
        const fallback = document.createElement("input");
        const select = vi.spyOn(fallback, "select");
        const failed = vi.fn();
        const done = vi.fn();
        render(Subject, {
            props: { label: "Copy", text: "report", fallback, onerror: failed, onsuccess: done },
        });
        const button = screen.getByRole("button");
        fireEvent.click(button);
        fireEvent.click(button);
        await waitFor(() => expect(done).toHaveBeenCalledOnce());
        fail(new Error("denied"));
        await pending.catch(() => {});
        expect(failed).not.toHaveBeenCalled();
        expect(select).not.toHaveBeenCalled();
        expect(button.getAttribute("data-copied")).toBe("true");
    });
    test("the caller can veto one click without replacing the copy action", async () => {
        const write = mockClipboard();
        const click = vi.fn().mockImplementationOnce((event) => event.preventDefault());
        render(Subject, { props: { label: "Copy", text: "report", onclick: click } });
        const button = screen.getByRole("button");
        fireEvent.click(button);
        expect(write).not.toHaveBeenCalled();
        fireEvent.click(button);
        expect(write).toHaveBeenCalledExactlyOnceWith("report");
        await waitFor(() => expect(button.getAttribute("data-copied")).toBe("true"));
    });
    test("an aria-disabled button cannot request clipboard access", () => {
        const copy = vi.fn(() => "private");
        mockClipboard();
        render(Subject, { props: { label: "Copy", "aria-disabled": "true", copy } });
        const button = screen.getByRole("button");
        button.focus();
        expect(document.activeElement).toBe(button);
        fireEvent.click(button);
        expect(copy).not.toHaveBeenCalled();
    });
});
