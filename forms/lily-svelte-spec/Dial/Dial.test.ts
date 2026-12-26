import { render, screen } from "@testing-library/svelte";
import { userEvent, type UserEvent } from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";

import Subject from "./Dial.svelte";

describe("Dial", () => {
    test("renders as a slider", () => {
        render(Subject, { props: { label: "Volume" } });
        expect(screen.getByRole("slider", { name: "Volume" })).toBeTruthy();
    });

    test("has correct ARIA value attributes", () => {
        render(Subject, { props: { label: "Volume", value: 50, min: 0, max: 100 } });
        const slider = screen.getByRole("slider");
        expect(slider.getAttribute("aria-valuenow")).toBe("50");
        expect(slider.getAttribute("aria-valuemin")).toBe("0");
        expect(slider.getAttribute("aria-valuemax")).toBe("100");
    });

    test("ArrowRight increases value", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { label: "Vol", value: 50 } });
        const slider = screen.getByRole("slider");
        slider.focus();
        await user.keyboard("{ArrowRight}");
        expect(slider.getAttribute("aria-valuenow")).toBe("51");
    });

    test("ArrowLeft decreases value", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { label: "Vol", value: 50 } });
        const slider = screen.getByRole("slider");
        slider.focus();
        await user.keyboard("{ArrowLeft}");
        expect(slider.getAttribute("aria-valuenow")).toBe("49");
    });

    test("Shift+Arrow uses large step", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { label: "Vol", value: 50, step: 1 } });
        const slider = screen.getByRole("slider");
        slider.focus();
        await user.keyboard("{Shift>}{ArrowRight}{/Shift}");
        expect(slider.getAttribute("aria-valuenow")).toBe("60");
    });

    test("Home sets to min", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { label: "Vol", value: 50, min: 0 } });
        const slider = screen.getByRole("slider");
        slider.focus();
        await user.keyboard("{Home}");
        expect(slider.getAttribute("aria-valuenow")).toBe("0");
    });

    test("End sets to max", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { label: "Vol", value: 50, max: 100 } });
        const slider = screen.getByRole("slider");
        slider.focus();
        await user.keyboard("{End}");
        expect(slider.getAttribute("aria-valuenow")).toBe("100");
    });

    test("clamps value at min", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { label: "Vol", value: 0, min: 0 } });
        const slider = screen.getByRole("slider");
        slider.focus();
        await user.keyboard("{ArrowLeft}");
        expect(slider.getAttribute("aria-valuenow")).toBe("0");
    });

    test("clamps value at max", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { label: "Vol", value: 100, max: 100 } });
        const slider = screen.getByRole("slider");
        slider.focus();
        await user.keyboard("{ArrowRight}");
        expect(slider.getAttribute("aria-valuenow")).toBe("100");
    });

    test("disabled dial ignores keys", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { label: "Vol", value: 50, disabled: true } });
        const slider = screen.getByRole("slider");
        slider.focus();
        await user.keyboard("{ArrowRight}");
        expect(slider.getAttribute("aria-valuenow")).toBe("50");
    });

    test("passes through attributes", () => {
        render(Subject, { props: { label: "Vol", "data-testid": "dial" } });
        expect(screen.getByTestId("dial")).toBeTruthy();
    });
});

describe("Dial and modifier keys", () => {
    test("leaves Alt, Ctrl and Meta to the browser", async () => {
        render(Subject, { props: { label: "L" } });
        // With Alt, Ctrl or Meta held the key is the browser's (tasks.md P69-T2).
        const el = document.querySelector<HTMLElement>(".dial")!;
        const before = el.getAttribute("aria-valuenow");
        for (const modifier of ["altKey", "ctrlKey", "metaKey"]) {
            const event = new KeyboardEvent("keydown", {
                key: "ArrowUp",
                bubbles: true,
                cancelable: true,
                [modifier]: true,
            });
            el.dispatchEvent(event);
            expect(event.defaultPrevented).toBe(false);
        }
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(el.getAttribute("aria-valuenow")).toBe(before);
    });
});

describe("Dial in right-to-left", () => {
    // The horizontal arrows swap where the computed direction is rtl, as in the other components (tasks.md P68-T2);
    // up and down do not.
    test("swaps the left and right arrows, not up and down", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { label: "Vol", value: 50 } });
        const slider = screen.getByRole("slider");
        slider.style.direction = "rtl";
        slider.focus();
        await user.keyboard("{ArrowLeft}");
        expect(slider.getAttribute("aria-valuenow")).toBe("51");
        await user.keyboard("{ArrowRight}");
        expect(slider.getAttribute("aria-valuenow")).toBe("50");
        await user.keyboard("{ArrowUp}");
        expect(slider.getAttribute("aria-valuenow")).toBe("51");
    });
});

describe("Dial values and availability", () => {
    test("decimal increments keep the original precision and consumers can veto one key", async () => {
        const user = userEvent.setup();
        const onkeydown = vi.fn((event: KeyboardEvent) => {
            if (event.key === "Home") event.preventDefault();
        });
        render(Subject, { props: { label: "Gain", value: 0.2, step: 0.1, onkeydown } });
        const dial = screen.getByRole("slider");
        dial.focus();
        await user.keyboard("{ArrowUp}{Home}");
        expect(onkeydown).toHaveBeenCalledTimes(2);
        expect(dial.getAttribute("aria-valuenow")).toBe("0.3");
    });
    test("a disabled dial cannot be re-enabled by a forwarded tab stop", async () => {
        const { rerender } = render(Subject, {
            props: { label: "Level", tabindex: 0, disabled: true, value: 150 },
        });
        const dial = screen.getByRole("slider");
        expect(dial.tabIndex).toBe(-1);
        expect(dial.getAttribute("aria-valuenow")).toBe("100");
        await rerender({ disabled: false, "aria-disabled": "true" });
        dial.dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true }));
        expect(dial.tabIndex).toBe(-1);
        expect(dial.getAttribute("aria-valuenow")).toBe("100");
    });
    test("reversed or missing numeric bounds cannot expose an impossible slider value", async () => {
        const { rerender } = render(Subject, {
            props: { label: "Level", min: 12, max: 5, value: 7 },
        });
        const dial = screen.getByRole("slider");
        expect(dial.getAttribute("aria-valuemin")).toBe("12");
        expect(dial.getAttribute("aria-valuemax")).toBe("12");
        expect(dial.getAttribute("aria-valuenow")).toBe("12");
        await rerender({ min: NaN, max: Infinity, value: NaN });
        expect(dial.getAttribute("aria-valuemin")).toBe("0");
        expect(dial.getAttribute("aria-valuemax")).toBe("100");
        expect(dial.getAttribute("aria-valuenow")).toBe("0");
    });
});

test("legacy composition and keys in inactive groups never move the dial", () => {
    render(Subject, { props: { label: "Volume", value: 20 } });
    const dial = screen.getByRole("slider");
    const press = (keyCode: number) => {
        const event = new KeyboardEvent("keydown", {
            key: "End",
            bubbles: true,
            cancelable: true,
            keyCode,
        });
        dial.dispatchEvent(event);
        expect(event.defaultPrevented).toBe(false);
    };
    press(229);
    for (const attribute of ["inert", "hidden"]) {
        dial.setAttribute(attribute, "");
        press(0);
        dial.removeAttribute(attribute);
    }
    expect(dial.getAttribute("aria-valuenow")).toBe("20");
});
