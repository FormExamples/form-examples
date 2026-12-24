import { fireEvent, render, screen } from "@testing-library/svelte";
import { userEvent, type UserEvent } from "@testing-library/user-event";
import { describe, expect, test } from "vitest";

import Subject from "./Editable.svelte";

describe("Editable", () => {
    test("displays value as text by default", () => {
        render(Subject, { props: { label: "Name", value: "Alice" } });
        expect(screen.getByText("Alice")).toBeTruthy();
    });

    test("the root is a div with the base class, holding a native button", () => {
        const { container } = render(Subject, {
            props: { label: "Name", value: "Alice", class: "mine" },
        });
        const root = container.querySelector(".editable")!;
        expect(root.tagName).toBe("DIV");
        expect(root.getAttribute("class")).toBe("editable mine");
        const button = screen.getByRole("button", { name: "Alice, Name" });
        expect(button.tagName).toBe("BUTTON");
        expect(button.getAttribute("type")).toBe("button");
        expect(button.className).toBe("editable-button");
        expect(root.contains(button)).toBe(true);
    });

    test("the accessible name starts with the visible value (WCAG 2.5.3 label in name)", () => {
        render(Subject, { props: { label: "Name", value: "Alice" } });
        expect(screen.getByRole("button").getAttribute("aria-label")).toBe("Alice, Name");
    });

    test("an empty value names the button by its label alone", () => {
        render(Subject, { props: { label: "Name", value: "" } });
        expect(screen.getByRole("button", { name: "Name" })).toBeTruthy();
    });

    test("clicking activates edit mode", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { label: "Name", value: "Alice" } });
        await user.click(screen.getByRole("button"));
        const input = screen.getByLabelText("Name");
        expect(input.tagName).toBe("INPUT");
        expect(input.className).toBe("editable-input");
        expect(document.activeElement).toBe(input);
    });

    test("Space on the button, its own key, activates edit mode", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { label: "Name", value: "Alice" } });
        screen.getByRole("button").focus();
        await user.keyboard(" ");
        expect(screen.getByLabelText("Name").tagName).toBe("INPUT");
    });

    test("Enter confirms edit", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { label: "Name", value: "Alice", editing: true } });
        const input = screen.getByLabelText("Name") as HTMLInputElement;
        await user.clear(input);
        await user.type(input, "Bob");
        await user.keyboard("{Enter}");
        expect(screen.getByText("Bob")).toBeTruthy();
        expect(document.activeElement).toBe(screen.getByRole("button"));
    });

    test("Escape cancels edit", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { label: "Name", value: "Alice", editing: true } });
        const input = screen.getByLabelText("Name") as HTMLInputElement;
        await user.clear(input);
        await user.type(input, "Bob");
        await user.keyboard("{Escape}");
        expect(screen.getByText("Alice")).toBeTruthy();
        expect(document.activeElement).toBe(screen.getByRole("button"));
    });

    test("disabled prevents editing", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { label: "Name", value: "Alice", disabled: true } });
        const btn = screen.getByRole("button");
        await user.click(btn);
        await fireEvent.click(btn);
        // Should still be in display mode.
        expect(screen.getByRole("button")).toBeTruthy();
        expect(screen.queryByRole("textbox")).toBeNull();
    });

    test("disabled disables the button", () => {
        render(Subject, { props: { label: "Name", value: "Alice", disabled: true } });
        expect((screen.getByRole("button") as HTMLButtonElement).disabled).toBe(true);
    });

    test("passes through attributes", () => {
        render(Subject, { props: { label: "Name", value: "A", "data-testid": "ed" } });
        expect(screen.getByTestId("ed").tagName).toBe("DIV");
    });
});

describe("Editable named by a visible label (tasks.md P85-T24)", () => {
    const button = (props: Record<string, string>) =>
        render(Subject, { props }).container.querySelector("button")!;

    test("labelledBy is added to the value, with no aria-label", () => {
        const view = button({ value: "Ward 4", labelledBy: "heading" });
        expect(view.getAttribute("aria-labelledby")).toBe(`${view.id} heading`);
        expect(view.hasAttribute("aria-label")).toBe(false);
    });

    test("inputId: the value names the button, and the label names an empty one", () => {
        const filled = button({ value: "Ward 4", inputId: "ward" });
        expect(filled.hasAttribute("aria-label")).toBe(false);
        expect(filled.id).not.toBe("ward");
        expect(button({ value: "", inputId: "ward" }).id).toBe("ward");
    });
});

describe("Editable in a form", () => {
    test("a form reset discards only the draft and a cancelled reset preserves it", async () => {
        const form = document.body.appendChild(document.createElement("form"));
        try {
            render(Subject, { target: form, props: { label: "Title", value: "Budget" } });
            await fireEvent.click(screen.getByRole("button"));
            await fireEvent.input(screen.getByRole("textbox"), { target: { value: "Forecast" } });
            await fireEvent.keyDown(screen.getByRole("textbox"), { key: "Enter" });
            await fireEvent.click(screen.getByRole("button"));
            const field = screen.getByRole("textbox") as HTMLInputElement;
            await fireEvent.input(field, { target: { value: "Draft" } });
            form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
            form.reset();
            await new Promise((resolve) => setTimeout(resolve, 0));
            expect(field.value).toBe("Draft");
            form.reset();
            await new Promise((resolve) => setTimeout(resolve, 0));
            expect(field.value).toBe("Forecast");
            await fireEvent.keyDown(field, { key: "Enter" });
            expect(screen.getByRole("button").textContent?.trim()).toBe("Forecast");
        } finally {
            form.remove();
        }
    });

    test("an enclosing disabled fieldset prevents confirmation or cancellation", async () => {
        const group = document.body.appendChild(document.createElement("fieldset"));
        try {
            render(Subject, {
                target: group,
                props: { label: "Title", value: "Budget", editing: true },
            });
            const field = screen.getByRole("textbox");
            group.disabled = true;
            for (const key of ["Enter", "Escape"]) {
                await fireEvent.keyDown(field, { key });
                expect(screen.queryByRole("textbox")).toBe(field);
            }
            group.disabled = false;
            await fireEvent.keyDown(field, { key: "Escape" });
            expect(screen.queryByRole("textbox")).toBeNull();
        } finally {
            group.remove();
        }
    });

    test("a cancelled button click does not enter edit mode", async () => {
        render(Subject, { props: { label: "Title", value: "Budget" } });
        const button = screen.getByRole("button");
        button.addEventListener("click", (event) => event.preventDefault(), { capture: true });
        await fireEvent.click(button);
        expect(screen.queryByRole("textbox")).toBeNull();
    });
});
