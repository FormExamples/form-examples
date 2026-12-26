// TagInputDiv inputAttributes and parse (the Roadmaps finding [10], tasks.md P85-T9).
import { fireEvent, render, screen } from "@testing-library/svelte";
import { tick } from "svelte";
import { afterEach, expect, test, vi } from "vitest";
import Subject from "./TagInputDiv.svelte";

afterEach(() => {
    document.body.innerHTML = "";
});

const commasAndLines = (text: string) => text.split(/[,\n]/);

function paste(field: HTMLElement, text: string) {
    const event = new Event("paste", { bubbles: true, cancelable: true }) as ClipboardEvent;
    Object.defineProperty(event, "clipboardData", { value: { getData: () => text } });
    field.dispatchEvent(event);
    return event;
}

test("inputAttributes reach the field", () => {
    render(Subject, {
        props: {
            label: "Allergies",
            inputAttributes: {
                id: "allergy",
                autocomplete: "off",
                maxlength: 40,
                "aria-describedby": "hint",
            },
        },
    });
    const field = screen.getByRole("textbox");
    expect(field.id).toBe("allergy");
    expect(field.getAttribute("autocomplete")).toBe("off");
    expect(field.getAttribute("maxlength")).toBe("40");
    expect(field.getAttribute("aria-describedby")).toBe("hint");
});

test("Enter still adds a tag when inputAttributes carry their own keydown", async () => {
    const onadd = vi.fn();
    const own = vi.fn();
    render(Subject, { props: { label: "Tags", onadd, inputAttributes: { onkeydown: own } } });
    const field = screen.getByRole("textbox") as HTMLInputElement;
    await fireEvent.input(field, { target: { value: "penicillin" } });
    await fireEvent.keyDown(field, { key: "Enter" });
    expect(onadd).toHaveBeenCalledWith("penicillin");
});

test("a paste that parse splits into several adds each, trimmed, and inserts nothing", () => {
    const onadd = vi.fn();
    render(Subject, { props: { label: "Tags", onadd, parse: commasAndLines } });
    const event = paste(screen.getByRole("textbox"), "penicillin, latex\n peanuts ,,");
    expect(event.defaultPrevented).toBe(true);
    expect(onadd.mock.calls.map(([tag]) => tag)).toEqual(["penicillin", "latex", "peanuts"]);
});

test("a paste keeps the rejected tags in the field, at the caret, and adds none twice on retry (P96-T64)", async () => {
    const onadd = vi.fn((tag: string) => tag !== "latex");
    render(Subject, { props: { label: "Tags", onadd, parse: commasAndLines, value: "[]" } });
    const field = screen.getByRole("textbox") as HTMLInputElement;
    field.setSelectionRange(1, 1);
    const event = paste(field, "penicillin, latex, peanuts");
    expect(event.defaultPrevented).toBe(true);
    await tick();
    expect(field.value).toBe("[latex]");
    expect(field.selectionStart).toBe(6);
    expect(onadd.mock.calls.map(([tag]) => tag)).toEqual(["penicillin", "latex", "peanuts"]);
});

test("a paste whose tags are all accepted leaves the field as it was", async () => {
    const onadd = vi.fn();
    render(Subject, { props: { label: "Tags", onadd, parse: commasAndLines, value: "draft" } });
    const field = screen.getByRole("textbox") as HTMLInputElement;
    paste(field, "a, b");
    await tick();
    expect(field.value).toBe("draft");
});

test("a paste of one tag stays an ordinary paste", () => {
    const onadd = vi.fn();
    render(Subject, { props: { label: "Tags", onadd, parse: commasAndLines } });
    const event = paste(screen.getByRole("textbox"), "penicillin");
    expect(event.defaultPrevented).toBe(false);
    expect(onadd).not.toHaveBeenCalled();
});

test("without parse a paste is never split", () => {
    const onadd = vi.fn();
    render(Subject, { props: { label: "Tags", onadd } });
    const event = paste(screen.getByRole("textbox"), "a, b, c");
    expect(event.defaultPrevented).toBe(false);
    expect(onadd).not.toHaveBeenCalled();
});

test("a paste with no text data is left alone", () => {
    const onadd = vi.fn();
    render(Subject, { props: { label: "Tags", onadd, parse: commasAndLines } });
    const event = new Event("paste", { bubbles: true, cancelable: true });
    screen.getByRole("textbox").dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
    expect(onadd).not.toHaveBeenCalled();
});

test("with parse, Enter adds every tag in the typed text and clears it", async () => {
    const onadd = vi.fn();
    render(Subject, { props: { label: "Tags", onadd, parse: commasAndLines } });
    const field = screen.getByRole("textbox") as HTMLInputElement;
    await fireEvent.input(field, { target: { value: "latex, peanuts" } });
    await fireEvent.keyDown(field, { key: "Enter" });
    expect(onadd.mock.calls.map(([tag]) => tag)).toEqual(["latex", "peanuts"]);
    expect(field.value).toBe("");
});

test("Enter on text that parses to nothing adds nothing and keeps the default", async () => {
    const onadd = vi.fn();
    render(Subject, { props: { label: "Tags", onadd, parse: commasAndLines } });
    const field = screen.getByRole("textbox") as HTMLInputElement;
    await fireEvent.input(field, { target: { value: " , " } });
    const notCancelled = await fireEvent.keyDown(field, { key: "Enter" });
    expect(notCancelled).toBe(true);
    expect(onadd).not.toHaveBeenCalled();
});

test("a draft changed by the add callback survives a refused paste", async () => {
    const onadd = (tag: string) => {
        input.value = "next";
        input.dispatchEvent(new Event("input", { bubbles: true }));
        return tag !== "b";
    };
    render(Subject, { props: { label: "Tags", value: "xyz", onadd, parse: commasAndLines } });
    const input = screen.getByRole("textbox") as HTMLInputElement;
    input.setSelectionRange(1, 2);
    paste(input, "a,b");
    await tick();
    expect(input.value).toBe("next");
    expect(input.selectionStart).toBe(4);
});

test("a draft changed by the add callback survives Enter", async () => {
    const onadd = vi.fn(() => {
        input.value = "next";
        input.dispatchEvent(new Event("input", { bubbles: true }));
    });
    render(Subject, { props: { label: "Tags", value: "latex", onadd } });
    const input = screen.getByRole("textbox") as HTMLInputElement;
    await fireEvent.keyDown(input, { key: "Enter" });
    expect(onadd).toHaveBeenCalledWith("latex");
    expect(input.value).toBe("next");
});
