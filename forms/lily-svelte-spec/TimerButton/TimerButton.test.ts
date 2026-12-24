import { fireEvent, render, screen } from "@testing-library/svelte";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import TimerButton from "./TimerButton.svelte";

const button = () => screen.getByRole("button", { name: "Continue" });

describe("TimerButton", () => {
    beforeEach(() => vi.useFakeTimers());
    afterEach(() => vi.useRealTimers());

    test("is a labelled button announcing politely, with the countdown in data-remaining-seconds", () => {
        render(TimerButton, { props: { label: "Continue", duration: 5 } });
        expect(button().tagName).toBe("BUTTON");
        expect(button().getAttribute("type")).toBe("button");
        expect(button().getAttribute("class")).toContain("timer-button");
        expect(button().getAttribute("aria-live")).toBe("polite");
        expect(button().getAttribute("data-remaining-seconds")).toBe("5");
    });

    test("counts down and activates itself once at zero", async () => {
        const onclick = vi.fn();
        render(TimerButton, { props: { label: "Continue", duration: 3, onclick } });
        await vi.advanceTimersByTimeAsync(1250);
        expect(button().getAttribute("data-remaining-seconds")).toBe("2");
        await vi.advanceTimersByTimeAsync(2000);
        expect(onclick).toHaveBeenCalledTimes(1);
        await vi.advanceTimersByTimeAsync(5000);
        expect(onclick).toHaveBeenCalledTimes(1);
    });

    test("a click activates at once, and only once", async () => {
        const onclick = vi.fn();
        render(TimerButton, { props: { label: "Continue", duration: 30, onclick } });
        await fireEvent.click(button());
        expect(onclick).toHaveBeenCalledTimes(1);
        await fireEvent.click(button());
        await vi.advanceTimersByTimeAsync(31000);
        expect(onclick).toHaveBeenCalledTimes(1);
    });

    test("disabled neither counts down nor activates", async () => {
        const onclick = vi.fn();
        render(TimerButton, { props: { label: "Continue", duration: 1, disabled: true, onclick } });
        await fireEvent.click(button());
        await vi.advanceTimersByTimeAsync(3000);
        expect(onclick).not.toHaveBeenCalled();
    });

    test("fractional seconds round up for display but use the original deadline", async () => {
        const onclick = vi.fn();
        render(TimerButton, { props: { label: "Continue", duration: 1.25, onclick } });
        expect(button().getAttribute("data-remaining-seconds")).toBe("2");
        await vi.advanceTimersByTimeAsync(250);
        expect(button().getAttribute("data-remaining-seconds")).toBe("1");
        await vi.advanceTimersByTimeAsync(999);
        expect(onclick).not.toHaveBeenCalled();
        await vi.advanceTimersByTimeAsync(1);
        expect(onclick).toHaveBeenCalledTimes(1);
    });
    test("aria-disabled cancels the countdown and enabling starts a full duration", async () => {
        const onclick = vi.fn();
        const { rerender } = render(TimerButton, {
            props: { label: "Continue", duration: 2, onclick },
        });
        await vi.advanceTimersByTimeAsync(1500);
        await rerender({ "aria-disabled": "true" });
        await fireEvent.click(button());
        await vi.advanceTimersByTimeAsync(3000);
        expect(onclick).not.toHaveBeenCalled();
        await rerender({ "aria-disabled": false });
        await vi.advanceTimersByTimeAsync(1999);
        expect(onclick).not.toHaveBeenCalled();
        await vi.advanceTimersByTimeAsync(1);
        expect(onclick).toHaveBeenCalledTimes(1);
        await rerender({ duration: 1 });
        await vi.advanceTimersByTimeAsync(2000);
        expect(onclick).toHaveBeenCalledTimes(1);
    });
    test("a new duration replaces the old deadline and uses the latest callback", async () => {
        const initial = vi.fn();
        const latest = vi.fn();
        const { rerender } = render(TimerButton, {
            props: { label: "Continue", duration: 1, onclick: initial },
        });
        await vi.advanceTimersByTimeAsync(500);
        await rerender({ duration: 2 });
        await vi.advanceTimersByTimeAsync(1000);
        await rerender({ onclick: latest });
        await vi.advanceTimersByTimeAsync(1000);
        expect(initial).not.toHaveBeenCalled();
        expect(latest).toHaveBeenCalledTimes(1);
    });
    test.each([-1, NaN, Infinity])(
        "duration %s allows manual activation only",
        async (duration) => {
            const onclick = vi.fn();
            render(TimerButton, { props: { label: "Continue", duration, onclick } });
            expect(button().getAttribute("data-remaining-seconds")).toBe("0");
            await vi.advanceTimersByTimeAsync(3000);
            expect(onclick).not.toHaveBeenCalled();
            await fireEvent.click(button());
            expect(onclick).toHaveBeenCalledTimes(1);
        },
    );

    test("a disabled fieldset stops the clock and enabling starts a full interval", async () => {
        const group = document.body.appendChild(document.createElement("fieldset"));
        const onclick = vi.fn();
        try {
            group.disabled = true;
            render(TimerButton, {
                target: group,
                props: { label: "Continue", duration: 2, onclick },
            });
            await vi.advanceTimersByTimeAsync(2500);
            expect(onclick).not.toHaveBeenCalled();
            group.disabled = false;
            await Promise.resolve();
            await vi.advanceTimersByTimeAsync(1000);
            expect(button().dataset.remainingSeconds).toBe("1");
            group.disabled = true;
            await Promise.resolve();
            await vi.advanceTimersByTimeAsync(2000);
            expect(onclick).not.toHaveBeenCalled();
            group.disabled = false;
            await Promise.resolve();
            await vi.advanceTimersByTimeAsync(1999);
            expect(onclick).not.toHaveBeenCalled();
            await vi.advanceTimersByTimeAsync(1);
            expect(onclick).toHaveBeenCalledOnce();
        } finally {
            group.remove();
        }
    });

    test("moving the first legend exemption stops the countdown until the button is enabled again", async () => {
        const group = document.body.appendChild(document.createElement("fieldset"));
        const target = group.appendChild(document.createElement("legend"));
        const earlier = document.createElement("legend");
        const onclick = vi.fn();
        try {
            group.disabled = true;
            render(TimerButton, { target, props: { label: "Continue", duration: 1, onclick } });
            await vi.advanceTimersByTimeAsync(500);
            group.prepend(earlier);
            await Promise.resolve();
            await vi.advanceTimersByTimeAsync(1500);
            expect(onclick).not.toHaveBeenCalled();
            earlier.remove();
            await Promise.resolve();
            await vi.advanceTimersByTimeAsync(999);
            expect(onclick).not.toHaveBeenCalled();
            await vi.advanceTimersByTimeAsync(1);
            expect(onclick).toHaveBeenCalledOnce();
        } finally {
            group.remove();
        }
    });

    test("a cancelled press leaves the deadline intact and cannot turn the timer into a submit button", async () => {
        const onclick = vi.fn();
        render(TimerButton, { props: { label: "Continue", duration: 2, onclick, type: "submit" } });
        button().addEventListener("click", (event) => event.preventDefault(), { capture: true });
        await fireEvent.click(button());
        expect(onclick).not.toHaveBeenCalled();
        expect(button().getAttribute("type")).toBe("button");
        await vi.advanceTimersByTimeAsync(2000);
        expect(onclick).toHaveBeenCalledOnce();
    });
});
