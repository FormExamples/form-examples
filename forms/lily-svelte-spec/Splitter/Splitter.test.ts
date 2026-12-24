import { render, screen, fireEvent } from "@testing-library/svelte";
import { describe, expect, test, vi } from "vitest";

import { tick } from "svelte";
import Subject from "./Splitter.svelte";
import ValueHost from "./SplitterValueTestHost.svelte";

describe("Splitter", () => {
    test("renders a separator", () => {
        render(Subject, { props: { label: "Resize" } });
        expect(screen.getByRole("separator")).toBeTruthy();
    });

    test("has aria-label", () => {
        render(Subject, { props: { label: "Resize panels" } });
        expect(screen.getByLabelText("Resize panels")).toBeTruthy();
    });

    test("defaults to vertical orientation", () => {
        render(Subject, { props: { label: "Resize" } });
        expect(screen.getByRole("separator").getAttribute("aria-orientation")).toBe("vertical");
    });

    test("supports horizontal orientation", () => {
        render(Subject, { props: { label: "Resize", orientation: "horizontal" } });
        expect(screen.getByRole("separator").getAttribute("aria-orientation")).toBe("horizontal");
    });

    test("is keyboard focusable", () => {
        render(Subject, { props: { label: "Resize" } });
        expect(screen.getByRole("separator").getAttribute("tabindex")).toBe("0");
    });

    test("passes through attributes", () => {
        render(Subject, { props: { label: "R", "data-testid": "sp" } });
        expect(screen.getByTestId("sp")).toBeTruthy();
    });

    test("unitSize: a pixel drag relative to the press, committed once (tasks.md P85-T9)", () => {
        const onChange = vi.fn();
        const onCommit = vi.fn();
        render(Subject, {
            props: {
                label: "Navigation width",
                value: 256,
                min: 208,
                max: 400,
                unitSize: 1,
                onChange,
                onCommit,
            },
        });
        const separator = screen.getByRole("separator");
        const fire = (type: string, clientX: number) => {
            const event = new MouseEvent(type, {
                bubbles: true,
                cancelable: true,
                button: 0,
                clientX,
            });
            Object.defineProperty(event, "pointerId", { value: 1 });
            separator.dispatchEvent(event);
        };
        fire("pointerdown", 260);
        fire("pointermove", 284);
        fire("pointerup", 284);
        expect(separator.getAttribute("aria-valuenow")).toBe("280");
        expect(onChange).toHaveBeenLastCalledWith(280);
        expect(onCommit.mock.calls).toEqual([[280]]);
    });

    test("--splitter-position is set on mount and follows a value set from outside (pixels with unitSize)", async () => {
        const { rerender } = render(Subject, {
            props: { label: "Width", value: 256, min: 208, max: 400, unitSize: 1 },
        });
        const separator = screen.getByRole("separator");
        expect(separator.style.getPropertyValue("--splitter-position")).toBe("256px");
        await rerender({ label: "Width", value: 300, min: 208, max: 400, unitSize: 1 });
        expect(separator.style.getPropertyValue("--splitter-position")).toBe("300px");
        expect(separator.getAttribute("style")).not.toContain("%");
    });

    test("a drag survives its own value changes: several moves, one drag", () => {
        const onCommit = vi.fn();
        render(Subject, {
            props: { label: "Width", value: 256, min: 208, max: 400, unitSize: 1, onCommit },
        });
        const separator = screen.getByRole("separator");
        const fire = (type: string, clientX: number) => {
            const event = new MouseEvent(type, {
                bubbles: true,
                cancelable: true,
                button: 0,
                clientX,
            });
            Object.defineProperty(event, "pointerId", { value: 1 });
            separator.dispatchEvent(event);
        };
        fire("pointerdown", 100);
        fire("pointermove", 110);
        fire("pointermove", 120);
        fire("pointermove", 130);
        fire("pointerup", 130);
        expect(separator.getAttribute("aria-valuenow")).toBe("286");
        expect(separator.style.getPropertyValue("--splitter-position")).toBe("286px");
        expect(onCommit.mock.calls).toEqual([[286]]);
    });

    test("a value changed by the parent moves --splitter-position without re-attaching", async () => {
        render(ValueHost);
        const separator = screen.getByRole("separator");
        expect(separator.style.getPropertyValue("--splitter-position")).toBe("256px");
        separator.focus();
        await fireEvent.keyDown(separator, { key: "End" });
        expect(separator.getAttribute("aria-valuenow")).toBe("400");
        screen.getByRole("button", { name: "Restore" }).click();
        await tick();
        expect(separator.getAttribute("aria-valuenow")).toBe("300");
        expect(separator.style.getPropertyValue("--splitter-position")).toBe("300px");
    });

    test.each(["vertical", "horizontal"] as const)(
        "a locked %s splitter reserves movement keys and leaves shortcuts and composition alone",
        (orientation) => {
            const onkeydown = vi.fn(),
                onpointerdown = vi.fn(),
                onChange = vi.fn();
            render(Subject, {
                props: {
                    orientation,
                    label: "Panels",
                    "aria-disabled": true,
                    onkeydown,
                    onpointerdown,
                    onChange,
                },
            });
            const handle = screen.getByRole("separator");
            const move = orientation === "vertical" ? "ArrowRight" : "ArrowDown";
            const key = (key: string, init: KeyboardEventInit = {}) =>
                !handle.dispatchEvent(
                    new KeyboardEvent("keydown", { bubbles: true, cancelable: true, key, ...init }),
                );
            for (const command of [move, "Home", "End", "Enter"]) expect(key(command)).toBe(true);
            const press = (button: number) =>
                !handle.dispatchEvent(
                    new MouseEvent("pointerdown", { button, bubbles: true, cancelable: true }),
                );
            expect(press(0)).toBe(true);
            expect(onpointerdown).not.toHaveBeenCalled();
            expect(press(2)).toBe(false);
            expect(onpointerdown).toHaveBeenCalledOnce();
            expect(onkeydown).not.toHaveBeenCalled();
            for (const flags of [
                { altKey: true },
                { ctrlKey: true },
                { metaKey: true },
                { isComposing: true },
                { keyCode: 229 },
            ])
                expect(key(move, flags)).toBe(false);
            expect(key("Tab")).toBe(false);
            expect(onkeydown).toHaveBeenCalledTimes(6);
            expect(onChange).not.toHaveBeenCalled();
            expect(handle.getAttribute("aria-valuenow")).toBe("50");
        },
    );
});
