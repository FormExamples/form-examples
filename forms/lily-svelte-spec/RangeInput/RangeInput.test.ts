import { fireEvent, render, screen } from "@testing-library/svelte";
import { flushSync, hydrate, unmount } from "svelte";
import { describe, expect, test } from "vitest";

import Subject from "./RangeInput.svelte";

describe("RangeInput", () => {
    test("renders a range input", () => {
        render(Subject, { props: { label: "Volume" } });
        expect(screen.getByRole("slider")).toBeTruthy();
    });

    test("has aria-label", () => {
        render(Subject, { props: { label: "Volume" } });
        expect(screen.getByLabelText("Volume")).toBeTruthy();
    });

    test("sets min and max", () => {
        render(Subject, { props: { label: "V", min: 10, max: 200 } });
        const input = screen.getByRole("slider") as HTMLInputElement;
        expect(input.min).toBe("10");
        expect(input.max).toBe("200");
    });

    test("sets step", () => {
        render(Subject, { props: { label: "V", step: 5 } });
        expect((screen.getByRole("slider") as HTMLInputElement).step).toBe("5");
    });

    test("supports disabled", () => {
        render(Subject, { props: { label: "V", disabled: true } });
        expect((screen.getByRole("slider") as HTMLInputElement).disabled).toBe(true);
    });

    test("passes through attributes", () => {
        render(Subject, { props: { label: "V", "data-testid": "ri" } });
        expect(screen.getByTestId("ri")).toBeTruthy();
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
