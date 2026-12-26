import { fireEvent, render, screen } from "@testing-library/svelte";
import { flushSync, hydrate, unmount } from "svelte";
import { describe, expect, test } from "vitest";

import Subject from "./Slider.svelte";

describe("Slider", () => {
    test("renders a range input (slider role)", () => {
        render(Subject, { props: { label: "Volume" } });
        expect(screen.getByRole("slider")).toBeTruthy();
    });

    test("has aria-label", () => {
        render(Subject, { props: { label: "Brightness" } });
        expect(screen.getByLabelText("Brightness")).toBeTruthy();
    });

    test("sets min and max", () => {
        render(Subject, { props: { label: "S", min: 10, max: 200 } });
        const input = screen.getByRole("slider") as HTMLInputElement;
        expect(input.min).toBe("10");
        expect(input.max).toBe("200");
    });

    test("sets step", () => {
        render(Subject, { props: { label: "S", step: 5 } });
        expect((screen.getByRole("slider") as HTMLInputElement).step).toBe("5");
    });

    test("supports disabled", () => {
        render(Subject, { props: { label: "S", disabled: true } });
        expect((screen.getByRole("slider") as HTMLInputElement).disabled).toBe(true);
    });

    test("passes through attributes", () => {
        render(Subject, { props: { label: "S", "data-testid": "sl" } });
        expect(screen.getByTestId("sl")).toBeTruthy();
    });

    test("passes aria-valuetext through to the range input", () => {
        render(Subject, { props: { label: "S", value: 20, "aria-valuetext": "20 percent" } });
        expect(screen.getByRole("slider").getAttribute("aria-valuetext")).toBe("20 percent");
    });

    test("an edit that arrives after the field is disabled changes nothing", async () => {
        render(Subject, { props: { label: "V", value: 20, disabled: true } });
        const input = screen.getByRole("slider") as HTMLInputElement;
        input.value = "60";
        await fireEvent.input(input);
        expect(input.value).toBe("20");
    });

    test("keeps an edit made before hydration", () => {
        const target = document.createElement("div");
        target.innerHTML = '<!--[--><input type="range" min="0" max="100" value="20" /><!--]-->';
        const input = target.querySelector("input")!;
        input.value = "60";
        let value = 20;
        const component = hydrate(Subject, {
            target,
            props: {
                label: "V",
                get value() {
                    return value;
                },
                set value(next) {
                    value = next;
                },
            },
        });
        flushSync();
        expect(value).toBe(60);
        void unmount(component);
    });
});

test("an external form resets its slider without overwriting the next edit", async () => {
    const form = document.createElement("form");
    form.id = "sound";
    document.body.append(form);
    const { unmount } = render(Subject, { props: { label: "Volume", value: 30, form: "sound" } });
    const field = screen.getByRole("slider") as HTMLInputElement;
    try {
        expect(field.form).toBe(form);
        form.reset();
        field.value = "85";
        field.dispatchEvent(new Event("input", { bubbles: true }));
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(field.value).toBe("85");
        form.reset();
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(field.value).toBe("30");
    } finally {
        unmount();
        form.remove();
    }
});
