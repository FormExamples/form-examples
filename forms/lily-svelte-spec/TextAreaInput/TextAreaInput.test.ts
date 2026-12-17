import { render, screen } from "@testing-library/svelte";
import { flushSync } from "svelte";
import { describe, expect, test, vi } from "vitest";

import Subject from "./TextAreaInput.svelte";

describe("TextAreaInput", () => {
    test("renders a text-area-input", () => {
        render(Subject, { props: { label: "Comments" } });
        expect(screen.getByRole("textbox")).toBeTruthy();
    });

    test("has aria-label", () => {
        render(Subject, { props: { label: "Your comments" } });
        expect(screen.getByLabelText("Your comments")).toBeTruthy();
    });

    test("sets rows attribute", () => {
        render(Subject, { props: { label: "C", rows: 5, "data-testid": "ta" } });
        expect((screen.getByTestId("ta") as HTMLTextAreaElement).rows).toBe(5);
    });

    test("supports required", () => {
        render(Subject, { props: { label: "C", required: true } });
        expect((screen.getByRole("textbox") as HTMLTextAreaElement).required).toBe(true);
    });

    test("supports disabled", () => {
        render(Subject, { props: { label: "C", disabled: true } });
        expect((screen.getByRole("textbox") as HTMLTextAreaElement).disabled).toBe(true);
    });

    test("passes through attributes", () => {
        render(Subject, { props: { label: "C", "data-testid": "ta" } });
        expect(screen.getByTestId("ta")).toBeTruthy();
    });

    test("autoResize off: no data-auto-resize and no inline size", () => {
        render(Subject, { props: { label: "C", value: "a\nb\nc" } });
        const field = screen.getByRole("textbox") as HTMLTextAreaElement;
        expect(field.hasAttribute("data-auto-resize")).toBe(false);
        expect(field.style.height).toBe("");
    });

    test("autoResize without field-sizing fits the height to the text, and refits as the value changes", () => {
        const height = vi
            .spyOn(HTMLTextAreaElement.prototype, "scrollHeight", "get")
            .mockReturnValue(72);
        // jsdom's CSS.supports says yes to field-sizing, so make it say no to take the script path.
        vi.stubGlobal("CSS", { supports: () => false });
        try {
            const { rerender } = render(Subject, {
                props: { label: "C", value: "one", autoResize: true },
            });
            const field = screen.getByRole("textbox") as HTMLTextAreaElement;
            expect(field.hasAttribute("data-auto-resize")).toBe(true);
            expect(field.style.height).toBe("72px");
            height.mockReturnValue(24);
            rerender({ label: "C", value: "", autoResize: true });
            flushSync();
            expect(field.style.height).toBe("24px");
            rerender({ label: "C", value: "", autoResize: false });
            flushSync();
            expect(field.style.height).toBe("");
        } finally {
            height.mockRestore();
            vi.unstubAllGlobals();
        }
    });

    test("autoResize with field-sizing uses it and fits nothing by script", () => {
        const supports = vi.fn((property: string) => property === "field-sizing");
        vi.stubGlobal("CSS", { supports });
        try {
            render(Subject, { props: { label: "C", value: "one", autoResize: true } });
            const field = screen.getByRole("textbox") as HTMLTextAreaElement;
            expect(field.style.getPropertyValue("field-sizing")).toBe("content");
            expect(field.style.height).toBe("");
        } finally {
            vi.unstubAllGlobals();
        }
    });

    test("autoResize without field-sizing refits when the width changes, not when only the height does", () => {
        const height = vi
            .spyOn(HTMLTextAreaElement.prototype, "scrollHeight", "get")
            .mockReturnValue(40);
        let width = 200;
        const clientWidth = vi
            .spyOn(HTMLTextAreaElement.prototype, "clientWidth", "get")
            .mockImplementation(() => width);
        let notify: () => void = () => {};
        const disconnect = vi.fn();
        vi.stubGlobal("CSS", { supports: () => false });
        vi.stubGlobal(
            "ResizeObserver",
            class {
                constructor(callback: () => void) {
                    notify = callback;
                }
                observe() {}
                disconnect = disconnect;
            },
        );
        try {
            const { unmount } = render(Subject, {
                props: {
                    label: "C",
                    value: "one",
                    autoResize: true,
                    style: "box-sizing: border-box; border: 3px solid",
                },
            });
            const field = screen.getByRole("textbox") as HTMLTextAreaElement;
            expect(field.style.height).toBe("46px");
            height.mockReturnValue(80);
            notify();
            expect(field.style.height).toBe("46px");
            width = 120;
            notify();
            expect(field.style.height).toBe("86px");
            unmount();
            expect(disconnect).toHaveBeenCalled();
        } finally {
            height.mockRestore();
            clientWidth.mockRestore();
            vi.unstubAllGlobals();
        }
    });
});
