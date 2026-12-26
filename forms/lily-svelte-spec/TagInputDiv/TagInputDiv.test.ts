import { fireEvent, render, screen } from "@testing-library/svelte";
import { createRawSnippet } from "svelte";
import { describe, expect, test, vi } from "vitest";

import Subject from "./TagInputDiv.svelte";

const field = (label: string) => screen.getByRole("textbox", { name: label }) as HTMLInputElement;

describe("TagInputDiv", () => {
    test("the root is a named group with the base class", () => {
        render(Subject, { props: { label: "Add tag", class: "extra" } });
        const root = screen.getByRole("group", { name: "Add tag" });
        expect(root.tagName).toBe("DIV");
        expect(root.classList.contains("tag-input-div")).toBe(true);
        expect(root.classList.contains("extra")).toBe(true);
    });

    test("holds a named text field", () => {
        render(Subject, { props: { label: "New tag" } });
        expect(field("New tag").type).toBe("text");
        expect(field("New tag").classList.contains("tag-input-div-field")).toBe(true);
    });

    test("the field takes disabled, placeholder, name and required", () => {
        render(Subject, {
            props: { label: "T", disabled: true, placeholder: "P", name: "n", required: true },
        });
        const input = field("T");
        expect(input.disabled).toBe(true);
        expect(input.placeholder).toBe("P");
        expect(input.name).toBe("n");
        expect(input.required).toBe(true);
    });

    test("passes other attributes to the root", () => {
        render(Subject, { props: { label: "T", "data-testid": "ti" } });
        expect(screen.getByTestId("ti").tagName).toBe("DIV");
    });

    test("renders the consumer's tags before the field", () => {
        const children = createRawSnippet(() => ({
            render: () => `<span data-testid="tag">one</span>`,
        }));
        render(Subject, { props: { label: "T", children } });
        expect(screen.getByTestId("tag").nextElementSibling).toBe(field("T"));
    });

    test("Enter adds the trimmed text and clears the field", async () => {
        const onadd = vi.fn();
        render(Subject, { props: { label: "T", value: "  one  ", onadd } });
        await fireEvent.keyDown(field("T"), { key: "Enter" });
        expect(onadd).toHaveBeenCalledWith("one");
        expect(field("T").value).toBe("");
    });

    test("Enter on blank text adds nothing and stays a normal Enter", async () => {
        const onadd = vi.fn();
        render(Subject, { props: { label: "T", value: "   ", onadd } });
        const notPrevented = await fireEvent.keyDown(field("T"), { key: "Enter" });
        expect(onadd).not.toHaveBeenCalled();
        expect(notPrevented).toBe(true);
    });

    test("Enter during an IME composition adds nothing", async () => {
        const onadd = vi.fn();
        render(Subject, { props: { label: "T", value: "one", onadd } });
        await fireEvent.keyDown(field("T"), { key: "Enter", isComposing: true });
        expect(onadd).not.toHaveBeenCalled();
        expect(field("T").value).toBe("one");
    });

    // P96-T16: a controlled tag input whose draft survives a rejection.
    test("an onadd that returns false rejects the tag and keeps the text", async () => {
        const onadd = vi.fn(() => false);
        render(Subject, { props: { label: "T", value: "too long", onadd } });
        const notPrevented = await fireEvent.keyDown(field("T"), { key: "Enter" });
        expect(onadd).toHaveBeenCalledWith("too long");
        expect(field("T").value).toBe("too long");
        // Still the tag field's Enter, never a form submit.
        expect(notPrevented).toBe(false);
    });

    test("with parse, Enter keeps only the rejected tags, so a retry adds none twice (P96-T64)", async () => {
        const onadd = vi.fn((tag: string) => tag !== "b" && tag !== "d");
        const parse = (text: string) => text.split(",");
        render(Subject, { props: { label: "T", value: "a, b ,c,d", onadd, parse } });
        await fireEvent.keyDown(field("T"), { key: "Enter" });
        expect(onadd.mock.calls.map(([tag]) => tag)).toEqual(["a", "b", "c", "d"]);
        expect(field("T").value).toBe("b ,d");
        onadd.mockClear();
        await fireEvent.keyDown(field("T"), { key: "Enter" });
        expect(onadd.mock.calls.map(([tag]) => tag)).toEqual(["b", "d"]);
    });

    test("with parse, Enter keeps the text as typed when every tag is rejected", async () => {
        const onadd = vi.fn(() => false);
        const parse = (text: string) => text.split(",");
        render(Subject, { props: { label: "T", value: " a, b ", onadd, parse } });
        await fireEvent.keyDown(field("T"), { key: "Enter" });
        expect(field("T").value).toBe(" a, b ");
    });

    test("a tag parse changed falls back to the rejected tags joined by a space", async () => {
        const onadd = vi.fn((tag: string) => tag !== "B" && tag !== "C");
        const parse = (text: string) => text.split(",").map((tag) => tag.toUpperCase());
        render(Subject, { props: { label: "T", value: "a,b,c", onadd, parse } });
        await fireEvent.keyDown(field("T"), { key: "Enter" });
        expect(field("T").value).toBe("B C");
    });
});

test("aria-labelledby names the group and the fields inside it (tasks.md P85-T24)", () => {
    const { container } = render(Subject, { props: { "aria-labelledby": "heading" } });
    for (const field of container.querySelectorAll("input")) {
        expect(field.getAttribute("aria-labelledby")).toBe("heading");
        expect(field.hasAttribute("aria-label")).toBe(false);
    }
    expect(container.querySelector("input")).not.toBeNull();
});

test.each(["Original", ""])(
    "Enter immediately after reset offers only the restored tag %j",
    async (value) => {
        const target = document.body.appendChild(document.createElement("form"));
        try {
            const onadd = vi.fn();
            render(Subject, { target, props: { label: "Tag", value, onadd } });
            const input = field("Tag");
            await fireEvent.input(input, { target: { value: "Discarded" } });
            target.reset();
            await fireEvent.keyDown(input, { key: "Enter" });
            expect(onadd.mock.calls).toEqual(value ? [[value]] : []);
            expect(input.value).toBe("");
        } finally {
            target.remove();
        }
    },
);

test("Enter keeps the separators of a multiline draft supplied by the caller", async () => {
    const onadd = vi.fn();
    render(Subject, {
        props: { label: "Tag", value: "One\nTwo", parse: (text) => text.split("\n"), onadd },
    });
    await fireEvent.keyDown(field("Tag"), { key: "Enter" });
    expect(onadd.mock.calls).toEqual([["One"], ["Two"]]);
});

test("Enter leaves a replacement draft supplied by the add handler intact", async () => {
    const onadd = () => {
        const input = field("Tag");
        input.value = "Next";
        input.dispatchEvent(new Event("input", { bubbles: true }));
    };
    render(Subject, { props: { label: "Tag", value: "First", onadd } });
    await fireEvent.keyDown(field("Tag"), { key: "Enter" });
    expect(field("Tag").value).toBe("Next");
});
