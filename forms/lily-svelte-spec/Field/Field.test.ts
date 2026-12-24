import { render, screen } from "@testing-library/svelte";
import { tick } from "svelte";
import { describe, expect, test } from "vitest";

import Subject from "./Field.svelte";
import FieldTestHost from "./FieldTestHost.svelte";
import FieldAutoLinkHost from "./FieldAutoLinkHost.svelte";

function textSnippet(text: string) {
    return (($$anchor: Comment) => {
        const node = document.createTextNode(text);
        $$anchor.before(node);
    }) as any;
}

describe("Field", () => {
    test("renders label", () => {
        render(Subject, { props: { label: "Name", children: textSnippet("input") } });
        expect(screen.getByText("Name")).toBeTruthy();
    });

    test("renders description", () => {
        render(Subject, {
            props: { label: "Name", description: "Full name", children: textSnippet("input") },
        });
        expect(screen.getByText("Full name")).toBeTruthy();
    });

    // P86-T3: a field's error is static text named by aria-describedby, not an alert; the error summary announces.
    test("renders the error as static text, not an alert", () => {
        const { container } = render(Subject, {
            props: { label: "Name", error: "Required", children: textSnippet("x") },
        });
        expect(container.querySelector('[role="alert"]')).toBeNull();
        expect(container.querySelector("p[id$='-error']")?.textContent?.trim()).toBe("Required");
    });

    test("required adds no asterisk of its own (the Roadmaps audit, 2026-12-16)", () => {
        const { container } = render(Subject, {
            props: { label: "Name", required: true, children: textSnippet("input") },
        });
        expect(container.querySelector(".field-label")!.textContent).toBe("Name");
        expect(container.querySelector(".field")!.hasAttribute("data-required")).toBe(true);
    });

    test("requiredText and optionalText are the consumer's words, read with the label", () => {
        const { container, unmount } = render(Subject, {
            props: {
                label: "Name",
                required: true,
                requiredText: "(required)",
                optionalText: "(optional)",
                children: textSnippet("input"),
            },
        });
        expect(container.querySelector(".field-label")!.textContent).toBe("Name (required)");
        expect(container.querySelector(".field-required")!.hasAttribute("aria-hidden")).toBe(false);
        expect(container.querySelector(".field-optional")).toBeNull();
        unmount();
        const other = render(Subject, {
            props: {
                label: "Nickname",
                requiredText: "(required)",
                optionalText: "(optional)",
                children: textSnippet("input"),
            },
        });
        expect(other.container.querySelector(".field-label")!.textContent).toBe(
            "Nickname (optional)",
        );
    });

    test("passes through attributes", () => {
        render(Subject, { props: { label: "N", "data-testid": "f", children: textSnippet("C") } });
        expect(screen.getByTestId("f")).toBeTruthy();
    });
});

// P86-T3: children receive the id the label points at and the ids of what describes the control.
describe("Field passes ids to its control", () => {
    test("the label names the control, and describedBy lists the description and the error shown", async () => {
        const { getByLabelText, rerender } = render(FieldTestHost, {
            props: { label: "Email", description: "Work address" },
        });
        const input = getByLabelText("Email") as HTMLInputElement;
        const descId = input.id + "-desc";
        expect(input.getAttribute("aria-describedby")).toBe(descId);
        expect(input.hasAttribute("aria-invalid")).toBe(false);
        await rerender({
            label: "Email",
            description: "Work address",
            error: "Enter an email address",
        });
        expect(input.getAttribute("aria-describedby")).toBe(`${descId} ${input.id}-error`);
        expect(input.getAttribute("aria-invalid")).toBe("true");
        expect(document.getElementById(input.id + "-error")?.textContent?.trim()).toBe(
            "Enter an email address",
        );
        await rerender({ label: "Email", description: undefined, error: undefined });
        expect(input.hasAttribute("aria-describedby")).toBe(false);
    });
});

// P86-T10: the Roadmaps checks for a bilingual form (2026-12-15).
describe("Field in a bilingual form", () => {
    const describedText = (input: HTMLElement) =>
        (input.getAttribute("aria-describedby") ?? "")
            .split(" ")
            .filter(Boolean)
            .map((id) => document.getElementById(id)?.textContent?.replace(/\s+/g, " ").trim());

    test("the label, hint and error with its prefix are what the control is named and described by", () => {
        const { getByLabelText } = render(FieldTestHost, {
            props: {
                label: "Short name",
                description: "Up to 20 characters",
                error: "Enter a short name",
                errorPrefix: "Error:",
            },
        });
        const input = getByLabelText("Short name");
        expect(describedText(input)).toEqual(["Up to 20 characters", "Error: Enter a short name"]);
        expect(document.querySelector(".field-error-prefix")?.textContent).toBe("Error:");
    });

    test("switching to Welsh updates the label, hint and error, and keeps the ids", async () => {
        const { getByLabelText, rerender } = render(FieldTestHost, {
            props: {
                label: "Short name",
                description: "Up to 20 characters",
                error: "Enter a short name",
                errorPrefix: "Error:",
            },
        });
        const id = getByLabelText("Short name").id;
        await rerender({
            label: "Enw byr",
            description: "Hyd at 20 nod",
            error: "Rhowch enw byr",
            errorPrefix: "Gwall:",
        });
        const input = getByLabelText("Enw byr");
        expect(input.id).toBe(id);
        expect(describedText(input)).toEqual(["Hyd at 20 nod", "Gwall: Rhowch enw byr"]);
    });

    test("correcting the error removes it, its reference and the invalid state", async () => {
        const { getByLabelText, rerender, container } = render(FieldTestHost, {
            props: { label: "Email", error: "Enter an email address", errorPrefix: "Error:" },
        });
        await rerender({ label: "Email", error: undefined, errorPrefix: "Error:" });
        const input = getByLabelText("Email");
        expect(input.hasAttribute("aria-describedby")).toBe(false);
        expect(input.hasAttribute("aria-invalid")).toBe(false);
        expect(container.querySelector(".field-error")).toBeNull();
        expect(container.querySelector(".field")?.hasAttribute("data-invalid")).toBe(false);
    });

    test("several invalid fields make no live regions: the error summary announces, once", () => {
        render(FieldTestHost, { props: { label: "Email", error: "One" } });
        render(FieldTestHost, { props: { label: "Email", error: "Two" } });
        expect(
            document.querySelectorAll('[role="alert"], [role="status"], [aria-live]').length,
        ).toBe(0);
    });

    test("repeated fields get unique ids, and each control points only at its own error", () => {
        render(FieldTestHost, { props: { label: "Email", error: "One" } });
        render(FieldTestHost, { props: { label: "Email", error: "Two" } });
        const ids = [...document.querySelectorAll("[id]")].map((el) => el.id);
        expect(new Set(ids).size).toBe(ids.length);
        const inputs = [...document.querySelectorAll("input")];
        expect(inputs.map((input) => describedText(input))).toEqual([["One"], ["Two"]]);
    });

    test("errorPosition before puts the error between the hint and the control", () => {
        const { container } = render(FieldTestHost, {
            props: { label: "Email", description: "Hint", error: "Wrong", errorPosition: "before" },
        });
        const order = [...container.querySelector(".field")!.children].map(
            (el) => el.className || el.tagName.toLowerCase(),
        );
        expect(order).toEqual(["field-label", "field-description", "field-error", "input"]);
    });

    test("the error sits after the control by default, and the root says it is invalid", () => {
        const { container } = render(FieldTestHost, {
            props: { label: "Email", description: "Hint", error: "Wrong" },
        });
        const order = [...container.querySelector(".field")!.children].map(
            (el) => el.className || el.tagName.toLowerCase(),
        );
        expect(order).toEqual(["field-label", "field-description", "input", "field-error"]);
        expect(container.querySelector(".field")?.hasAttribute("data-invalid")).toBe(true);
    });

    test("describedBy adds a counter or an outside hint after the description and the error", () => {
        const counter = document.body.appendChild(
            Object.assign(document.createElement("p"), {
                id: "name-count",
                textContent: "12 of 20",
            }),
        );
        const { getByLabelText } = render(FieldTestHost, {
            props: {
                label: "Email",
                description: "Hint",
                error: "Too long",
                describedBy: "name-count",
            },
        });
        expect(describedText(getByLabelText("Email"))).toEqual(["Hint", "Too long", "12 of 20"]);
        counter.remove();
    });

    test("the label has its own hook", () => {
        const { container } = render(FieldTestHost, { props: { label: "Email" } });
        expect(container.querySelector("label.field-label")?.textContent).toBe("Email");
    });

    test('as="fieldset": a fieldset named by its legend, described as a whole, not per control', () => {
        const { container } = render(FieldTestHost, {
            props: {
                label: "Date of birth",
                description: "For example, 27 3 2007",
                error: "Enter a date",
                as: "fieldset",
            },
        });
        const group = screen.getByRole("group", { name: "Date of birth" });
        expect(group.localName).toBe("fieldset");
        expect(group.classList.contains("field")).toBe(true);
        expect(container.querySelector("legend.field-label")).not.toBeNull();
        expect(container.querySelector("label")).toBeNull();
        const ids = group.getAttribute("aria-describedby")!.split(" ");
        expect(ids.map((id) => document.getElementById(id)?.className)).toEqual([
            "field-description",
            "field-error",
        ]);
        expect(container.querySelector("input")!.hasAttribute("aria-describedby")).toBe(false);
    });

    test("the default root is a div with a label for the control, and no aria-describedby of its own", () => {
        const { container } = render(FieldTestHost, {
            props: { label: "Name", description: "Full name" },
        });
        const root = container.querySelector(".field")!;
        expect(root.localName).toBe("div");
        expect(root.hasAttribute("aria-describedby")).toBe(false);
        expect(screen.getByLabelText("Name").getAttribute("aria-describedby")).toBeTruthy();
    });
});

// P96-T46: the control takes only the id; Field links the description and the error itself, after none of the
// consumer's own ids are lost, and marks it aria-invalid while an error is shown.
describe("links its words to the control it wraps (P96-T46)", () => {
    const names = (el: Element) =>
        el
            .getAttribute("aria-describedby")!
            .split(" ")
            .map((id) => document.getElementById(id)?.className || id);

    test("a native input: description and error first, the consumer's own id kept", async () => {
        const { rerender } = render(FieldAutoLinkHost, {
            props: { description: "As on the label", error: "Choose a medicine" },
        });
        const input = screen.getByLabelText("Medicine");
        expect(names(input)).toEqual(["field-description", "field-error", "counter"]);
        expect(input.getAttribute("aria-invalid")).toBe("true");

        await rerender({ description: "As on the label", error: undefined });
        await tick();
        expect(names(input)).toEqual(["field-description", "counter"]);
        expect(input.hasAttribute("aria-invalid")).toBe(false);
    });

    test("Combobox's inner input, by its inputId", async () => {
        const { container } = render(FieldAutoLinkHost, {
            props: { control: "combobox", description: "Start typing", error: "Choose a medicine" },
        });
        const input = screen.getByRole("combobox");
        expect(input.getAttribute("aria-describedby")).toBe(
            [...container.querySelectorAll(".field-description, .field-error")]
                .map((p) => p.id)
                .join(" "),
        );
        expect(input.getAttribute("aria-invalid")).toBe("true");
        expect(container.querySelector(".combobox")!.hasAttribute("aria-describedby")).toBe(false);
    });

    test("a fieldset combines hint, error and forwarded descriptions in order", async () => {
        const { container, rerender } = render(Subject, {
            props: {
                as: "fieldset",
                label: "Details",
                description: "Hint",
                error: "Missing",
                describedBy: "help extra",
                "aria-describedby": "extra more",
                children: textSnippet("Inputs"),
            },
        });
        const group = container.querySelector("fieldset")!;
        const hint = group.querySelector(".field-description")!.id;
        const error = group.querySelector(".field-error")!.id;
        expect(group.getAttribute("aria-describedby")).toBe(
            [hint, error, "help", "extra", "more"].join(" "),
        );
        await rerender({ error: undefined });
        expect(group.getAttribute("aria-describedby")).toBe(
            [hint, "help", "extra", "more"].join(" "),
        );
    });
});
