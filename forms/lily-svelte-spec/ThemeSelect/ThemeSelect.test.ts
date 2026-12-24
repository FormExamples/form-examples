import { render, screen } from "@testing-library/svelte";
import { describe, expect, test } from "vitest";

import Subject from "./ThemeSelect.svelte";

function optionsSnippet() {
    return (($anchor: Comment) => {
        const opt1 = document.createElement("option");
        opt1.value = "light";
        opt1.textContent = "Light";
        const opt2 = document.createElement("option");
        opt2.value = "dark";
        opt2.textContent = "Dark";
        $anchor.before(opt1, opt2);
    }) as any;
}

describe("ThemeSelect", () => {
    test("renders a select", () => {
        render(Subject, { props: { label: "Theme", children: optionsSnippet() } });
        expect(screen.getByRole("combobox")).toBeTruthy();
    });

    test("has aria-label", () => {
        render(Subject, {
            props: { label: "Choose theme", children: optionsSnippet() },
        });
        expect(screen.getByLabelText("Choose theme")).toBeTruthy();
    });

    test("renders option children", () => {
        render(Subject, { props: { label: "Theme", children: optionsSnippet() } });
        expect(screen.getByText("Light")).toBeTruthy();
        expect(screen.getByText("Dark")).toBeTruthy();
    });

    test("passes through attributes", () => {
        render(Subject, {
            props: { label: "T", "data-testid": "tc", children: optionsSnippet() },
        });
        expect(screen.getByTestId("tc")).toBeTruthy();
    });

    test("a reset restores the supplied theme when it differs from the first option", async () => {
        const form = document.body.appendChild(document.createElement("form"));
        try {
            render(Subject, {
                target: form,
                props: { label: "Theme", value: "dark", children: optionsSnippet() },
            });
            const select = form.querySelector("select")!;
            select.value = "light";
            select.dispatchEvent(new Event("change", { bubbles: true }));
            form.reset();
            await new Promise((resolve) => setTimeout(resolve, 0));
            expect(select.value).toBe("dark");
        } finally {
            form.remove();
        }
    });

    test("a blank forwarded name preserves the label until a usable override arrives", async () => {
        const { rerender } = render(Subject, {
            props: { label: "Theme", "aria-label": "  ", children: optionsSnippet() },
        });
        const field = screen.getByRole("combobox", { name: "Theme" });
        await rerender({ "aria-label": "Colour scheme" });
        expect(screen.getByRole("combobox", { name: "Colour scheme" })).toBe(field);
    });
    test("a forwarded multiple attribute cannot change the scalar theme binding", () => {
        const { container } = render(Subject, {
            props: { label: "Theme", multiple: true, children: optionsSnippet() },
        });
        const field = container.querySelector("select")!;
        expect(field.multiple).toBe(false);
        expect(field.value).toBe("light");
    });
});
