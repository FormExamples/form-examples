import { render } from "@testing-library/svelte";
import { userEvent, type UserEvent } from "@testing-library/user-event";
import { describe, expect, test } from "vitest";

import Subject from "./AccordionCheckbox.svelte";

function textSnippet(text: string) {
    return (($$anchor: Comment) => {
        const node = document.createTextNode(text);
        $$anchor.before(node);
    }) as any;
}

describe("AccordionCheckbox", () => {
    test("reset returns focus from a closing panel and leaves outside focus alone", async () => {
        const form = document.body.appendChild(document.createElement("form"));
        render(Subject, { target: form, props: { label: "Show", children: textSnippet("Body") } });
        const box = form.querySelector("input")!;
        const child = form
            .querySelector('[role="region"]')!
            .appendChild(document.createElement("button"));

        const user = userEvent.setup();
        await user.click(box);
        child.focus();
        expect(document.activeElement).toBe(child);

        form.reset();
        await new Promise((resolve) => setTimeout(resolve, 5));

        expect(box.checked).toBe(false);
        expect(box.getAttribute("aria-expanded")).toBe("false");
        expect(document.activeElement).toBe(box);
        const outside = form.appendChild(document.createElement("button"));
        await user.click(box);
        outside.focus();

        form.reset();
        await new Promise((resolve) => setTimeout(resolve, 5));

        expect(document.activeElement).toBe(outside);
        form.remove();
    });

    test("renders the root div with class accordion-checkbox", () => {
        const { container } = render(Subject, {
            props: { label: "Show", children: textSnippet("Content") },
        });
        const root = container.querySelector(".accordion-checkbox");
        expect(root).toBeTruthy();
    });

    test("renders the checkbox input inside the root", () => {
        const { container } = render(Subject, {
            props: { label: "Show", children: textSnippet("Content") },
        });
        const input = container.querySelector(
            ".accordion-checkbox > input.accordion-checkbox-input",
        ) as HTMLInputElement | null;
        expect(input).toBeTruthy();
        expect(input!.type).toBe("checkbox");
    });

    test("renders the label with for matching the checkbox id", () => {
        const { container } = render(Subject, {
            props: { label: "Show options", children: textSnippet("Content") },
        });
        const input = container.querySelector(".accordion-checkbox-input") as HTMLInputElement;
        const label = container.querySelector(".accordion-checkbox-label") as HTMLLabelElement;
        expect(label.textContent).toContain("Show options");
        expect(label.htmlFor).toBe(input.id);
    });

    test("links aria-controls to the panel id", () => {
        const { container } = render(Subject, {
            props: { label: "Show", children: textSnippet("Content") },
        });
        const input = container.querySelector(".accordion-checkbox-input") as HTMLInputElement;
        const panel = container.querySelector(".accordion-checkbox-panel") as HTMLElement;
        expect(input.getAttribute("aria-controls")).toBe(panel.id);
    });

    test("the panel has role=region and aria-labelledby pointing at the checkbox", () => {
        const { container } = render(Subject, {
            props: { label: "Show", children: textSnippet("Content") },
        });
        const input = container.querySelector(".accordion-checkbox-input") as HTMLInputElement;
        const panel = container.querySelector(".accordion-checkbox-panel") as HTMLElement;
        expect(panel.getAttribute("role")).toBe("region");
        expect(panel.getAttribute("aria-labelledby")).toBe(input.id);
    });

    test("the panel is hidden by default", () => {
        const { container } = render(Subject, {
            props: { label: "Show", children: textSnippet("Hidden body") },
        });
        const input = container.querySelector(".accordion-checkbox-input") as HTMLInputElement;
        const panel = container.querySelector(".accordion-checkbox-panel") as HTMLElement;
        expect(input.checked).toBe(false);
        expect(input.getAttribute("aria-expanded")).toBe("false");
        expect(panel.hidden).toBe(true);
    });

    test("the panel is visible when initially checked", () => {
        const { container } = render(Subject, {
            props: { label: "Show", checked: true, children: textSnippet("Visible body") },
        });
        const input = container.querySelector(".accordion-checkbox-input") as HTMLInputElement;
        const panel = container.querySelector(".accordion-checkbox-panel") as HTMLElement;
        expect(input.checked).toBe(true);
        expect(input.getAttribute("aria-expanded")).toBe("true");
        expect(panel.hidden).toBe(false);
    });

    test("toggling the checkbox reveals and hides the panel", async () => {
        const user: UserEvent = userEvent.setup();
        const { container } = render(Subject, {
            props: { label: "Show", children: textSnippet("Body") },
        });
        const input = container.querySelector(".accordion-checkbox-input") as HTMLInputElement;
        const panel = container.querySelector(".accordion-checkbox-panel") as HTMLElement;

        await user.click(input);
        expect(input.checked).toBe(true);
        expect(input.getAttribute("aria-expanded")).toBe("true");
        expect(panel.hidden).toBe(false);

        await user.click(input);
        expect(input.checked).toBe(false);
        expect(input.getAttribute("aria-expanded")).toBe("false");
        expect(panel.hidden).toBe(true);
    });

    test("Space key toggles the checkbox", async () => {
        const user: UserEvent = userEvent.setup();
        const { container } = render(Subject, {
            props: { label: "Show", children: textSnippet("Body") },
        });
        const input = container.querySelector(".accordion-checkbox-input") as HTMLInputElement;
        input.focus();
        await user.keyboard(" ");
        expect(input.checked).toBe(true);
    });

    test("renders panel children", () => {
        const { container } = render(Subject, {
            props: { label: "Show", checked: true, children: textSnippet("Inner content") },
        });
        const panel = container.querySelector(".accordion-checkbox-panel") as HTMLElement;
        expect(panel.textContent).toContain("Inner content");
    });

    test("uses provided id as base for the checkbox and panel ids", () => {
        const { container } = render(Subject, {
            props: { label: "Show", id: "custom", children: textSnippet("Body") },
        });
        const input = container.querySelector(".accordion-checkbox-input") as HTMLInputElement;
        const panel = container.querySelector(".accordion-checkbox-panel") as HTMLElement;
        expect(input.id).toBe("custom-checkbox");
        expect(panel.id).toBe("custom-panel");
    });
});

test("the first toggle after reset starts at the checked default", async () => {
    const form = document.body.appendChild(document.createElement("form"));
    render(Subject, {
        target: form,
        props: { label: "Show", checked: true, children: textSnippet("Body") },
    });
    const box = form.querySelector("input")!;
    const panel = form.querySelector<HTMLElement>('[role="region"]')!;
    await userEvent.setup().click(box);
    expect(box.checked).toBe(false);
    form.reset();
    box.click();
    await new Promise((resolve) => setTimeout(resolve, 5));
    expect(box.checked).toBe(false);
    expect(box.getAttribute("aria-expanded")).toBe("false");
    expect(panel.hidden).toBe(true);
    form.reset();
    await new Promise((resolve) => setTimeout(resolve, 5));
    expect(box.checked).toBe(true);
    expect(panel.hidden).toBe(false);
    form.remove();
});
