import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/svelte";
import ChatComposer from "./ChatComposer.svelte";

const LABELS = { label: "Message", sendLabel: "Send", stopLabel: "Stop" };
const setup = (props: Record<string, unknown> = {}) => {
    const onSend = vi.fn();
    const onStop = vi.fn();
    const r = render(ChatComposer, { props: { ...LABELS, onSend, onStop, ...props } });
    const ta = screen.getByRole("textbox", { name: "Message" }) as HTMLTextAreaElement;
    return { ...r, ta, onSend, onStop };
};
const type = (ta: HTMLTextAreaElement, text: string) =>
    fireEvent.input(ta, { target: { value: text } });

describe("ChatComposer", () => {
    it("renders a <form> with the base class, a named textarea and one button", () => {
        const { container, ta } = setup();
        expect(container.querySelector("form.chat-composer")).toBeTruthy();
        expect(ta.classList.contains("chat-composer-input")).toBe(true);
        expect(container.querySelectorAll("button").length).toBe(1);
    });

    it("the button is the send button: type=submit, data-state=send, named by sendLabel", () => {
        const { container } = setup();
        const b = container.querySelector("button")!;
        expect(b.getAttribute("type")).toBe("submit");
        expect(b.getAttribute("data-state")).toBe("send");
        expect(screen.getByRole("button", { name: "Send" })).toBe(b);
    });

    it("the send button is disabled, not hidden, while the text is empty or whitespace", async () => {
        const { ta, container } = setup();
        const b = container.querySelector("button")!;
        expect(b.disabled).toBe(true);
        await type(ta, "   ");
        expect(b.disabled).toBe(true);
        await type(ta, "hi");
        expect(b.disabled).toBe(false);
    });

    it("Enter sends the value and prevents the line break", async () => {
        const { ta, onSend } = setup();
        await type(ta, "hello");
        const notPrevented = await fireEvent.keyDown(ta, { key: "Enter" });
        expect(onSend).toHaveBeenCalledWith("hello");
        expect(notPrevented).toBe(false);
    });

    it("Shift+Enter does not send (it inserts a line break)", async () => {
        const { ta, onSend } = setup();
        await type(ta, "hello");
        const notPrevented = await fireEvent.keyDown(ta, { key: "Enter", shiftKey: true });
        expect(onSend).not.toHaveBeenCalled();
        expect(notPrevented).toBe(true);
    });

    it("Enter during IME composition does not send", async () => {
        const { ta, onSend } = setup();
        await type(ta, "こん");
        await fireEvent.keyDown(ta, { key: "Enter", isComposing: true });
        expect(onSend).not.toHaveBeenCalled();
    });

    it("Enter on empty text or when disabled does not send", async () => {
        const a = setup();
        await fireEvent.keyDown(a.ta, { key: "Enter" });
        expect(a.onSend).not.toHaveBeenCalled();
        a.unmount();
        const b = setup({ value: "hi", disabled: true });
        await fireEvent.keyDown(b.ta, { key: "Enter" });
        expect(b.onSend).not.toHaveBeenCalled();
    });

    it("submitting the form (the send button) sends", async () => {
        const { ta, container, onSend } = setup();
        await type(ta, "hello");
        await fireEvent.submit(container.querySelector("form")!);
        expect(onSend).toHaveBeenCalledWith("hello");
    });

    it("while busy the same button becomes stop: type=button, data-state=stop, named by stopLabel", () => {
        const { container } = setup({ busy: true, value: "x" });
        const b = container.querySelector("button")!;
        expect(b.getAttribute("type")).toBe("button");
        expect(b.getAttribute("data-state")).toBe("stop");
        expect(screen.getByRole("button", { name: "Stop" })).toBe(b);
        expect(b.disabled).toBe(false);
    });

    it("pressing stop calls onStop and never onSend; Enter while busy does not send", async () => {
        const { container, ta, onSend, onStop } = setup({ busy: true, value: "x" });
        await fireEvent.click(container.querySelector("button")!);
        expect(onStop).toHaveBeenCalledTimes(1);
        await fireEvent.keyDown(ta, { key: "Enter" });
        expect(onSend).not.toHaveBeenCalled();
    });

    it("rows follow the number of lines, clamped to minRows and maxRows", async () => {
        const { ta } = setup({ minRows: 2, maxRows: 4 });
        expect(ta.rows).toBe(2);
        await type(ta, "a\nb\nc");
        expect(ta.rows).toBe(3);
        await type(ta, "a\nb\nc\nd\ne\nf");
        expect(ta.rows).toBe(4);
    });

    it("disabled disables the textarea and the button", () => {
        const { ta, container } = setup({ disabled: true, value: "x" });
        expect(ta.disabled).toBe(true);
        expect(container.querySelector("button")!.disabled).toBe(true);
    });

    it("passes placeholder and name to the textarea", () => {
        const { ta } = setup({ placeholder: "Ask", name: "msg" });
        expect(ta.placeholder).toBe("Ask");
        expect(ta.name).toBe("msg");
    });

    it("an initial value fills the textarea, and typing updates it", async () => {
        const { ta } = setup({ value: "hi" });
        expect(ta.value).toBe("hi");
        await type(ta, "hello");
        expect(ta.value).toBe("hello");
    });

    it("appends the consumer class after the base class and spreads rest props on the form", () => {
        const { container } = setup({ class: "mine", id: "cc1" });
        const f = container.querySelector("form")!;
        expect(f.getAttribute("class")).toBe("chat-composer mine");
        expect(f.id).toBe("cc1");
    });

    it("keys other than Enter are typing, left to the textarea", () => {
        const { ta, onSend } = setup();
        const event = new KeyboardEvent("keydown", { key: "a", bubbles: true, cancelable: true });
        ta.dispatchEvent(event);
        expect(event.defaultPrevented).toBe(false);
        expect(onSend).not.toHaveBeenCalled();
    });

    it("pressing stop while busy without an onStop callback does not throw", async () => {
        const { container } = render(ChatComposer, {
            props: { ...LABELS, busy: true, value: "x" },
        });
        await fireEvent.click(container.querySelector("button")!);
        expect(container.querySelector("button")!.getAttribute("data-state")).toBe("stop");
    });

    it("clicking the send button when not busy submits without calling onStop", async () => {
        const { container, onStop } = setup({ value: "hello" });
        await fireEvent.click(container.querySelector("button")!);
        expect(onStop).not.toHaveBeenCalled();
    });
});

it("Enter uses the validated send button and respects cancellation and key repeat", () => {
    const { ta: field, onSend: called } = setup({ value: "draft", busy: false });
    const form = field.form!;
    const button = form.querySelector("button")!;
    expect(field.getAttribute("aria-label")).toBe("Message");
    const enter = (init: KeyboardEventInit = {}) =>
        field.dispatchEvent(
            new KeyboardEvent("keydown", {
                key: "Enter",
                bubbles: true,
                cancelable: true,
                ...init,
            }),
        );
    const submitters: (HTMLElement | null)[] = [];
    form.addEventListener("submit", (event) => submitters.push(event.submitter), true);
    field.addEventListener("keydown", (event) => event.preventDefault(), {
        capture: true,
        once: true,
    });
    enter();
    expect(enter({ shiftKey: true })).toBe(true);
    expect(enter({ keyCode: 229 })).toBe(true);
    enter({ repeat: true });
    const attachment = document.createElement("input");
    attachment.required = true;
    form.prepend(attachment);
    expect(enter()).toBe(false);
    expect(submitters).toEqual([]);
    expect(called.mock.calls.length).toBe(0);
    attachment.value = "ready";
    button.disabled = true;
    enter();
    expect(submitters).toEqual([]);
    button.disabled = false;
    form.addEventListener("submit", (event) => event.preventDefault(), {
        capture: true,
        once: true,
    });
    enter();
    expect(called.mock.calls.length).toBe(0);
    expect(enter()).toBe(false);
    expect(submitters).toEqual([button, button]);
    expect(called.mock.calls.length).toBe(1);
    expect(field.value).toBe("draft");
});

it("the Stop button respects cancellation and never reacts to Enter in the draft", () => {
    const { ta: field, onStop: called } = setup({ value: "draft", busy: true });
    const button = field.form!.querySelector("button")!;
    field.dispatchEvent(
        new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }),
    );
    button.addEventListener("click", (event) => event.preventDefault(), {
        capture: true,
        once: true,
    });
    button.click();
    expect(called.mock.calls.length).toBe(0);
    button.click();
    expect(called.mock.calls.length).toBe(1);
});

it("leaves Enter in an accessory textarea to the caller", async () => {
    const onkeydown = vi.fn();
    const { ta, onSend } = setup({ value: "draft", onkeydown });
    const notes = document.createElement("textarea");
    ta.form!.prepend(notes);
    expect(await fireEvent.keyDown(notes, { key: "Enter" })).toBe(true);
    expect(onkeydown).toHaveBeenCalledOnce();
    expect(onSend).not.toHaveBeenCalled();
    expect(ta.value).toBe("draft");
});

it("a new draft typed in the same task as reset survives and is the text sent", async () => {
    const { ta, onSend } = setup({ value: "Original" });
    await type(ta, "Old draft");
    ta.form!.reset();
    ta.value = "New draft";
    ta.dispatchEvent(new Event("input", { bubbles: true }));
    await new Promise((resolve) => setTimeout(resolve, 5));
    expect(ta.value).toBe("New draft");
    await fireEvent.keyDown(ta, { key: "Enter" });
    expect(onSend).toHaveBeenCalledExactlyOnceWith("New draft");
    ta.form!.reset();
    await new Promise((resolve) => setTimeout(resolve, 5));
    expect(ta.value).toBe("Original");
});

it.each(["Original", ""])(
    "an immediate submit after reset reads the restored draft %j",
    async (initial) => {
        const { ta, onSend } = setup({ value: initial });
        await type(ta, "Discarded");
        ta.form!.reset();
        ta.form!.requestSubmit();
        expect(onSend.mock.calls).toEqual(initial ? [[initial]] : []);
        expect(ta.value).toBe(initial);
    },
);

it.each(["", "Restored"])(
    "Enter uses the current draft before the next render, initial %j",
    async (initial) => {
        const { ta: field, onSend } = setup({ value: initial });
        const sent = () => onSend.mock.calls;
        const button = field.form!.querySelector("button")!;
        if (initial) {
            await type(field, "");
            expect(button.disabled).toBe(true);
            field.form!.reset();
            field.form!.addEventListener("reset", (e) => e.preventDefault(), { once: true });
            field.form!.reset();
        } else {
            field.value = "First edit";
            field.dispatchEvent(new Event("input", { bubbles: true }));
        }
        const enter = (init: KeyboardEventInit = {}) =>
            field.dispatchEvent(
                new KeyboardEvent("keydown", {
                    key: "Enter",
                    bubbles: true,
                    cancelable: true,
                    ...init,
                }),
            );
        enter({ isComposing: true });
        enter({ repeat: true });
        expect(sent()).toEqual([]);
        const submitters: (HTMLElement | null)[] = [];
        field.form!.addEventListener("submit", (e) => submitters.push(e.submitter), true);
        enter();
        expect(submitters).toEqual([button]);
        expect(sent()).toEqual([[initial || "First edit"]]);
        field.value = "  ";
        field.dispatchEvent(new Event("input", { bubbles: true }));
        enter();
        expect(sent()).toHaveLength(1);
        await new Promise((resolve) => setTimeout(resolve, 5));
        expect(field.value).toBe("  ");
    },
);
