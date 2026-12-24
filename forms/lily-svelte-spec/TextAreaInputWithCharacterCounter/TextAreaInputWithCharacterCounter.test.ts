import { fireEvent, render, screen } from "@testing-library/svelte";
import { afterEach, describe, expect, test, vi } from "vitest";
import TextAreaInputWithCharacterCounter from "./TextAreaInputWithCharacterCounter.svelte";

describe("TextAreaInputWithCharacterCounter", () => {
    test("renders with content", () => {
        render(TextAreaInputWithCharacterCounter, { props: { label: "Test", maxLength: 100 } });
        const el = screen.getByLabelText("Test");
        expect(el).toBeTruthy();
        const wrapper = el.closest(".text-area-input-with-character-counter");
        expect(wrapper).toBeTruthy();
    });

    test("counts with the numbers alone by default: no English", () => {
        const { container } = render(TextAreaInputWithCharacterCounter, {
            props: { label: "Test", maxLength: 100 },
        });
        expect(container.textContent).toContain("0 / 100");
        expect(container.textContent).not.toMatch(/characters|of/);
    });

    test("fills in the consumer's counterTemplate", () => {
        const { container } = render(TextAreaInputWithCharacterCounter, {
            props: {
                label: "Test",
                maxLength: 100,
                counterTemplate: "{count} de {max} caractères",
            },
        });
        expect(container.textContent).toContain("0 de 100 caractères");
    });

    test("the counter is not live itself: a status takes it once typing pauses", async () => {
        vi.useFakeTimers();
        render(TextAreaInputWithCharacterCounter, { props: { label: "Test", maxLength: 10 } });
        const field = screen.getByLabelText("Test");
        const status = screen.getByRole("status");
        expect(document.querySelector("[aria-live]")).toBeNull();
        for (const text of ["a", "ab", "abc"]) {
            await fireEvent.input(field, { target: { value: text } });
            vi.advanceTimersByTime(300);
        }
        expect(status.textContent).toBe("0 / 10");
        vi.advanceTimersByTime(1000);
        await Promise.resolve();
        expect(status.textContent).toBe("3 / 10");
        expect(
            document.getElementById(field.getAttribute("aria-describedby")!)!.contains(status),
        ).toBe(true);
    });

    afterEach(() => vi.useRealTimers());

    test("a repeated count token and live text follow the field after a shadow-root reset", async () => {
        const host = document.createElement("div");
        document.body.append(host);
        try {
            const form = document.createElement("form");
            host.attachShadow({ mode: "open" }).append(form);
            render(TextAreaInputWithCharacterCounter, {
                target: form,
                props: {
                    maxLength: 25,
                    label: "Notes",
                    counterTemplate: "{count} / {max} ({count})",
                    value: "Start",
                    announceDelay: 0,
                },
            });
            const field = form.querySelector("textarea")!;
            const status = form.querySelector('[role="status"]')!;
            await fireEvent.input(field, { target: { value: "Edit" } });
            expect(status.textContent).toBe("4 / 25 (4)");
            form.reset();
            await vi.waitFor(() => expect(status.textContent).toBe("5 / 25 (5)"));
            expect(field.value).toBe("Start");
        } finally {
            host.remove();
        }
    });
    test("the text area owns both its counter and the caller's guidance", () => {
        const { container } = render(TextAreaInputWithCharacterCounter, {
            props: {
                maxLength: 30,
                "aria-label": "Note",
                "aria-describedby": "hint",
                "aria-invalid": true,
            },
        });
        const field = screen.getByRole("textbox", { name: "Note" });
        const ids = field.getAttribute("aria-describedby")!.split(" ");
        expect(ids).toContain("hint");
        expect(ids).toContain(screen.getByRole("status").parentElement!.id);
        expect(field.getAttribute("aria-invalid")).toBe("true");
        expect(container.firstElementChild!.hasAttribute("aria-describedby")).toBe(false);
    });
});
