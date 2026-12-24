import { fireEvent, render, screen } from "@testing-library/svelte";
import { afterEach, describe, expect, test, vi } from "vitest";
import DateTimeNowInput from "./DateTimeNowInput.svelte";

const labels = { dateLabel: "Fecha", timeLabel: "Hora", nowLabel: "Ahora" };

describe("DateTimeNowInput", () => {
    afterEach(() => vi.useRealTimers());

    test("renders a labelled group with the base class", () => {
        render(DateTimeNowInput, { props: { label: "Cita", ...labels } });
        const el = screen.getByRole("group", { name: "Cita" });
        expect(el.getAttribute("class")).toContain("date-time-now-input");
    });

    test("names the date input, time input and Now button from its props", () => {
        const { container } = render(DateTimeNowInput, { props: { label: "Cita", ...labels } });
        expect(container.querySelector('input[type="date"]')!.getAttribute("aria-label")).toBe(
            "Fecha",
        );
        expect(container.querySelector('input[type="time"]')!.getAttribute("aria-label")).toBe(
            "Hora",
        );
        const button = screen.getByRole("button", { name: "Ahora" });
        expect(button.textContent!.trim()).toBe("Ahora");
    });

    test("has no English default: without labels the controls carry no name or text", () => {
        const { container } = render(DateTimeNowInput, { props: { label: "Cita" } as never });
        for (const el of container.querySelectorAll("input, button"))
            expect(el.hasAttribute("aria-label")).toBe(false);
        expect(container.querySelector("button")!.textContent!.trim()).toBe("");
        expect(container.textContent).not.toMatch(/Date|Time|Now/);
    });

    test("Now fills both inputs with the current local date and time", async () => {
        vi.useFakeTimers({ toFake: ["Date"] });
        vi.setSystemTime(new Date(2026, 9, 31, 9, 5));
        const { container } = render(DateTimeNowInput, { props: { label: "Cita", ...labels } });
        await fireEvent.click(screen.getByRole("button", { name: "Ahora" }));
        expect((container.querySelector('input[type="date"]') as HTMLInputElement).value).toBe(
            "2026-10-31",
        );
        expect((container.querySelector('input[type="time"]') as HTMLInputElement).value).toBe(
            "09:05",
        );
    });

    test("typing a date and a time writes them back to the bound values", async () => {
        const bound = { dateValue: "", timeValue: "" };
        render(DateTimeNowInput, {
            props: {
                label: "Event time",
                ...labels,
                get dateValue() {
                    return bound.dateValue;
                },
                set dateValue(v: string) {
                    bound.dateValue = v;
                },
                get timeValue() {
                    return bound.timeValue;
                },
                set timeValue(v: string) {
                    bound.timeValue = v;
                },
            },
        });
        await fireEvent.input(screen.getByLabelText("Fecha"), { target: { value: "2026-11-21" } });
        await fireEvent.input(screen.getByLabelText("Hora"), { target: { value: "09:30" } });
        expect(bound).toEqual({ dateValue: "2026-11-21", timeValue: "09:30" });
    });

    test("Now changes both fields and reset restores the initial pair, including midnight", async () => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date(2025, 10, 5, 9, 7));
        const target = document.createElement("form");
        document.body.append(target);
        try {
            render(DateTimeNowInput, {
                target,
                props: { ...labels, label: "Cita", dateValue: "2024-02-29", timeValue: "00:00" },
            });
            const [date, time] = target.querySelectorAll("input");
            await fireEvent.click(target.querySelector("button")!);
            expect([date.value, time.value]).toEqual(["2025-11-05", "09:07"]);
            target.reset();
            await vi.runOnlyPendingTimersAsync();
            expect([date.value, time.value]).toEqual(["2024-02-29", "00:00"]);
        } finally {
            target.remove();
        }
    });

    test("a cancelled Now click preserves both edits", async () => {
        render(DateTimeNowInput, {
            props: { label: "Cita", ...labels, dateValue: "2026-01-01", timeValue: "08:30" },
        });
        const now = screen.getByRole("button");
        now.addEventListener("click", (event) => event.preventDefault(), { capture: true });
        await fireEvent.click(now);
        expect((screen.getByLabelText("Fecha") as HTMLInputElement).value).toBe("2026-01-01");
        expect((screen.getByLabelText("Hora") as HTMLInputElement).value).toBe("08:30");
    });
});
