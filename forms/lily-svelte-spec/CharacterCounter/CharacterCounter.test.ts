import { render, screen } from "@testing-library/svelte";
import { afterEach, describe, expect, test, vi } from "vitest";

import Subject from "./CharacterCounter.svelte";

const root = (container: HTMLElement) => container.querySelector(".character-counter")!;
const visible = (container: HTMLElement) => container.querySelector(".character-counter-text")!;

describe("CharacterCounter", () => {
    afterEach(() => vi.useRealTimers());

    test("renders a span with the base class, a visible count and a status", () => {
        const { container } = render(Subject, { props: { count: 5, max: 280 } });
        expect(root(container).tagName).toBe("SPAN");
        expect(root(container).hasAttribute("role")).toBe(false);
        expect(root(container).hasAttribute("aria-live")).toBe(false);
        expect(screen.getByRole("status")).toBeTruthy();
    });

    test("displays count only when no max", () => {
        const { container } = render(Subject, { props: { count: 42 } });
        expect(visible(container).textContent).toBe("42");
        expect(screen.getByRole("status").textContent).toBe("42");
    });

    test("displays count / max when max provided", () => {
        const { container } = render(Subject, { props: { count: 50, max: 280 } });
        expect(visible(container).textContent).toBe("50 / 280");
    });

    test("the visible count is hidden from assistive technology; the status is what is read", () => {
        const { container } = render(Subject, { props: { count: 1 } });
        expect(visible(container).getAttribute("aria-hidden")).toBe("true");
        expect(screen.getByRole("status").classList.contains("screen-reader-span")).toBe(true);
    });

    test("a run of changes is announced once, after the pause", async () => {
        vi.useFakeTimers();
        const { container, rerender } = render(Subject, { props: { count: 0, max: 10 } });
        const status = screen.getByRole("status");
        for (const count of [1, 2, 3, 4]) {
            await rerender({ count, max: 10 });
            vi.advanceTimersByTime(300);
        }
        expect(visible(container).textContent).toBe("4 / 10");
        expect(status.textContent).toBe("0 / 10");
        vi.advanceTimersByTime(1000);
        await Promise.resolve();
        expect(status.textContent).toBe("4 / 10");
    });

    test("announceDelay sets the pause", async () => {
        vi.useFakeTimers();
        const { rerender } = render(Subject, { props: { count: 0, announceDelay: 200 } });
        await rerender({ count: 7, announceDelay: 200 });
        vi.advanceTimersByTime(199);
        expect(screen.getByRole("status").textContent).toBe("0");
        vi.advanceTimersByTime(1);
        await Promise.resolve();
        expect(screen.getByRole("status").textContent).toBe("7");
    });

    test("exposes data-count and data-remaining on the root", () => {
        const { container } = render(Subject, { props: { count: 50, max: 280 } });
        expect(root(container).getAttribute("data-count")).toBe("50");
        expect(root(container).getAttribute("data-remaining")).toBe("230");
    });

    test("exposes data-over-limit when over max, and not when under", () => {
        const over = render(Subject, { props: { count: 300, max: 280 } });
        expect(root(over.container).getAttribute("data-over-limit")).toBe("true");
        over.unmount();
        const under = render(Subject, { props: { count: 100, max: 280 } });
        expect(root(under.container).getAttribute("data-over-limit")).toBeNull();
    });

    test("applies aria-label to the status", () => {
        render(Subject, { props: { label: "Character count" } });
        expect(screen.getByRole("status").getAttribute("aria-label")).toBe("Character count");
    });

    test("passes through additional HTML attributes", () => {
        render(Subject, { props: { "data-testid": "counter" } });
        expect(screen.getByTestId("counter").classList.contains("character-counter")).toBe(true);
    });

    test("nothing new to say starts no timer (the Roadmaps audit, 2026-12-16)", () => {
        vi.useFakeTimers();
        render(Subject, { props: { count: 3, max: 10 } });
        expect(vi.getTimerCount()).toBe(0);
    });

    test("format gives the consumer's words to the visible text and the status", async () => {
        vi.useFakeTimers();
        const format = ({ remaining, over }: { remaining?: number; over: boolean }) =>
            over ? `${-remaining!} too many` : `${remaining} left`;
        const { container, rerender } = render(Subject, { props: { count: 8, max: 10, format } });
        expect(visible(container).textContent).toBe("2 left");
        expect(screen.getByRole("status").textContent).toBe("2 left");
        await rerender({ count: 13, max: 10, format });
        vi.advanceTimersByTime(1000);
        await Promise.resolve();
        expect(screen.getByRole("status").textContent).toBe("3 too many");
    });

    test("below the threshold the status is empty and data-below-threshold is set", async () => {
        vi.useFakeTimers();
        const { container, rerender } = render(Subject, {
            props: { count: 5, max: 100, threshold: 75 },
        });
        expect(screen.getByRole("status").textContent).toBe("");
        expect(root(container).hasAttribute("data-below-threshold")).toBe(true);
        expect(vi.getTimerCount()).toBe(0);
        await rerender({ count: 80, max: 100, threshold: 75 });
        expect(root(container).hasAttribute("data-below-threshold")).toBe(false);
        vi.advanceTimersByTime(1000);
        await Promise.resolve();
        expect(screen.getByRole("status").textContent).toBe("80 / 100");
    });

    test("leaving the threshold clears status immediately and re-entering waits for the pause", async () => {
        vi.useFakeTimers();
        const { rerender, getByRole } = render(Subject, {
            props: { count: 8, max: 10, threshold: 8, announceDelay: 200 },
        });
        const status = getByRole("status");
        expect(status.textContent).toBe("8 / 10");
        await rerender({ count: 9 });
        await rerender({ count: 7 });
        expect(status.textContent).toBe("");
        await rerender({ count: 8 });
        await vi.advanceTimersByTimeAsync(199);
        expect(status.textContent).toBe("");
        await vi.advanceTimersByTimeAsync(1);
        expect(status.textContent).toBe("8 / 10");
    });

    test("a zero delay replaces a pending count immediately without scheduling another timer", async () => {
        vi.useFakeTimers();
        const { rerender, getByRole } = render(Subject, {
            props: { count: 1, announceDelay: 200 },
        });
        await rerender({ count: 2 });
        await rerender({ count: 3, announceDelay: 0 });
        expect(getByRole("status").textContent).toBe("3");
        expect(vi.getTimerCount()).toBe(0);
    });
});
