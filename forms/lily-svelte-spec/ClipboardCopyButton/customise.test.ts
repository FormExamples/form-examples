// ClipboardCopyButton customisation (the Roadmaps finding [28], tasks.md P85-T9): a `copy` callback that supplies the
// text at click time, a manual-selection fallback when the copy fails, a feedback `duration`, and the reset timer
// replaced by a new copy and cleared on unmount.
import { render, screen } from "@testing-library/svelte";
import { afterEach, expect, test, vi } from "vitest";
import Subject from "./ClipboardCopyButton.svelte";

function mockClipboard(impl?: (text: string) => Promise<void>) {
    const writeText = vi.fn<(text: string) => Promise<void>>(impl ?? (() => Promise.resolve()));
    Object.defineProperty(navigator, "clipboard", {
        value: { writeText },
        writable: true,
        configurable: true,
    });
    return writeText;
}

afterEach(() => {
    vi.useRealTimers();
    document.body.innerHTML = "";
    window.getSelection()?.removeAllRanges();
});

test("copy supplies the text at click time and wins over text", async () => {
    const writeText = mockClipboard();
    let token = "old";
    const copy = vi.fn(async () => {
        token = "renewed";
        return `https://example.test/?t=${token}`;
    });
    render(Subject, { props: { text: "stale", copy, label: "Copy link" } });
    screen.getByRole("button").click();
    await vi.waitFor(() =>
        expect(writeText).toHaveBeenCalledWith("https://example.test/?t=renewed"),
    );
    expect(copy).toHaveBeenCalledTimes(1);
});

test("a copy callback that throws reports through onerror and copies nothing", async () => {
    const writeText = mockClipboard();
    const error = new Error("session expired");
    const onerror = vi.fn();
    render(Subject, { props: { copy: () => Promise.reject(error), label: "Copy", onerror } });
    screen.getByRole("button").click();
    await vi.waitFor(() => expect(onerror).toHaveBeenCalledWith(error));
    expect(writeText).not.toHaveBeenCalled();
    expect(screen.getByRole("button").getAttribute("data-copied")).toBe("false");
});

test("when the copy fails, the fallback field is focused and its text selected", async () => {
    mockClipboard(() => Promise.reject(new DOMException("denied", "NotAllowedError")));
    const field = document.createElement("input");
    field.value = "ABC-123";
    document.body.append(field);
    const onerror = vi.fn();
    render(Subject, { props: { text: "ABC-123", label: "Copy code", fallback: field, onerror } });
    screen.getByRole("button").click();
    await vi.waitFor(() => expect(onerror).toHaveBeenCalled());
    expect(document.activeElement).toBe(field);
    expect([field.selectionStart, field.selectionEnd]).toEqual([0, 7]);
});

test("a fallback that is not a field has its contents selected", async () => {
    Object.defineProperty(navigator, "clipboard", {
        value: undefined,
        configurable: true,
        writable: true,
    });
    const code = document.createElement("code");
    code.textContent = "npm install lily";
    document.body.append(code);
    render(Subject, { props: { text: "npm install lily", label: "Copy", fallback: code } });
    screen.getByRole("button").click();
    await vi.waitFor(() => expect(window.getSelection()?.toString()).toBe("npm install lily"));
});

test("without a fallback a failed copy selects nothing", async () => {
    mockClipboard(() => Promise.reject(new Error("no")));
    const onerror = vi.fn();
    render(Subject, { props: { text: "x", label: "Copy", onerror } });
    screen.getByRole("button").click();
    await vi.waitFor(() => expect(onerror).toHaveBeenCalled());
    expect(window.getSelection()?.toString()).toBe("");
});

test("duration sets how long data-copied stays true", async () => {
    mockClipboard();
    vi.useFakeTimers();
    render(Subject, { props: { text: "x", label: "Copy", duration: 500 } });
    const button = screen.getByRole("button");
    button.click();
    await vi.advanceTimersByTimeAsync(0);
    expect(button.getAttribute("data-copied")).toBe("true");
    await vi.advanceTimersByTimeAsync(499);
    expect(button.getAttribute("data-copied")).toBe("true");
    await vi.advanceTimersByTimeAsync(1);
    expect(button.getAttribute("data-copied")).toBe("false");
});

test("a second copy restarts the timer instead of being cut short by the first", async () => {
    mockClipboard();
    vi.useFakeTimers();
    render(Subject, { props: { text: "x", label: "Copy", duration: 1000 } });
    const button = screen.getByRole("button");
    button.click();
    await vi.advanceTimersByTimeAsync(800);
    button.click();
    await vi.advanceTimersByTimeAsync(400);
    expect(button.getAttribute("data-copied")).toBe("true");
    await vi.advanceTimersByTimeAsync(600);
    expect(button.getAttribute("data-copied")).toBe("false");
});

test("unmounting clears the pending reset", async () => {
    mockClipboard();
    vi.useFakeTimers();
    const { unmount } = render(Subject, { props: { text: "x", label: "Copy" } });
    screen.getByRole("button").click();
    await vi.advanceTimersByTimeAsync(0);
    expect(vi.getTimerCount()).toBe(1);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
});
