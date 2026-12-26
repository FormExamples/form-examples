import { fireEvent, render, screen } from "@testing-library/svelte";
import { afterEach, describe, expect, test, vi } from "vitest";

import { resetDevWarnings } from "../dev-warning";
import Subject from "./QuantityInputDiv.svelte";

const units = [
    { value: "kg", label: "kilograms", min: 0, max: 300, step: 0.1 },
    { value: "[lb_av]", label: "pounds", min: 0, max: 660, step: 0.1 },
];
const base = { label: "Weight", magnitudeLabel: "Amount", unitLabel: "Unit", units };

afterEach(() => {
    vi.restoreAllMocks();
    resetDevWarnings();
});

describe("QuantityInputDiv", () => {
    test("renders a named group with a labelled number and a labelled unit select", () => {
        const { container } = render(Subject, { props: { ...base, class: "extra" } });
        const group = screen.getByRole("group", { name: "Weight" });
        expect(group).toBe(container.querySelector("div.quantity-input-div"));
        expect(group.className).toContain("extra");
        const number = screen.getByLabelText("Amount") as HTMLInputElement;
        expect(number.type).toBe("number");
        expect((screen.getByLabelText("Unit") as HTMLSelectElement).value).toBe("kg");
    });

    test("the number takes the limits of the unit chosen", async () => {
        render(Subject, { props: base });
        const number = screen.getByLabelText("Amount") as HTMLInputElement;
        expect(number.max).toBe("300");
        await fireEvent.change(screen.getByLabelText("Unit"), { target: { value: "[lb_av]" } });
        expect(number.max).toBe("660");
        expect(number.step).toBe("0.1");
    });

    test("changing the unit keeps the number as typed: nothing is converted", async () => {
        render(Subject, { props: base });
        const number = screen.getByLabelText("Amount") as HTMLInputElement;
        await fireEvent.input(number, { target: { value: "70" } });
        await fireEvent.change(screen.getByLabelText("Unit"), { target: { value: "[lb_av]" } });
        expect(number.value).toBe("70");
    });

    test("one unit is text, linked to the number, and submitted with it", () => {
        const { container } = render(Subject, {
            props: { label: "Weight", magnitudeLabel: "Amount", units: [units[0]], name: "weight" },
        });
        expect(container.querySelector("select")).toBeNull();
        const number = screen.getByLabelText("Amount");
        const unit = container.querySelector(".quantity-input-div-unit") as HTMLElement;
        expect(unit.tagName).toBe("SPAN");
        expect(number.getAttribute("aria-describedby")).toBe(unit.id);
        expect((container.querySelector('input[type="hidden"]') as HTMLInputElement).name).toBe(
            "weight-unit",
        );
    });

    test("one unit without a name is shown as text and not submitted", () => {
        const { container } = render(Subject, {
            props: { label: "Weight", magnitudeLabel: "Amount", units: [units[0]] },
        });
        expect(container.querySelector("span.quantity-input-div-unit")?.textContent).toBe(
            units[0].label,
        );
        expect(container.querySelector("select")).toBeNull();
        expect(container.querySelector("input[type=hidden]")).toBeNull();
    });

    test("names the fields from name", () => {
        const { container } = render(Subject, { props: { ...base, name: "weight" } });
        expect(
            (container.querySelector(".quantity-input-div-magnitude") as HTMLInputElement).name,
        ).toBe("weight-magnitude");
        expect((container.querySelector("select") as HTMLSelectElement).name).toBe("weight-unit");
    });

    test("a form reset puts both values back", async () => {
        const form = document.createElement("form");
        document.body.append(form);
        render(Subject, { target: form, props: { ...base, magnitude: "70" } });
        const number = screen.getByLabelText("Amount") as HTMLInputElement;
        await fireEvent.input(number, { target: { value: "82" } });
        await fireEvent.change(screen.getByLabelText("Unit"), { target: { value: "[lb_av]" } });
        form.reset();
        await new Promise((resolve) => setTimeout(resolve, 10));
        expect(number.value).toBe("70");
        expect((screen.getByLabelText("Unit") as HTMLSelectElement).value).toBe("kg");
        form.remove();
    });

    test("warns when more than one unit has no unit label", () => {
        const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
        render(Subject, { props: { ...base, unitLabel: undefined } });
        expect(warn).toHaveBeenCalledWith(
            expect.stringContaining("QuantityInputDiv has no unitLabel"),
        );
    });

    test("updating unit labels keeps existing option values intact", async () => {
        const { rerender } = render(Subject, { props: base });
        await rerender({
            ...base,
            units: [
                { ...units[0], label: "kg" },
                { ...units[1], label: "lb" },
            ],
        });
        const opts = [...(screen.getByLabelText("Unit") as HTMLSelectElement).options];
        expect(opts.map((o) => o.textContent)).toEqual(["kg", "lb"]);
    });
});

test("P65-T7: a disabled quantity submits neither the number nor the unit", () => {
    for (const [list, disabled] of [
        [[units[0]], false],
        [[units[0]], true],
        [units, false],
        [units, true],
    ] as const) {
        const form = document.body.appendChild(document.createElement("form"));
        const view = render(Subject, {
            target: form,
            props: { ...base, units: [...list], name: "weight", disabled },
        });
        expect([...new FormData(form).keys()]).toEqual(
            disabled ? [] : ["weight-magnitude", "weight-unit"],
        );
        view.unmount();
        form.remove();
    }
});

test.each(["magnitude", "unit"])(
    "an immediate %s edit leaves the other part to reset",
    async (part) => {
        const form = document.createElement("form");
        form.id = "weight-form";
        document.body.append(form);
        try {
            const props = {
                label: "Weight",
                magnitudeLabel: "Amount",
                unitLabel: "Unit",
                units,
                name: "weight",
                magnitude: "75",
                unit: "[lb_av]",
                form: form.id,
            };
            const { container } = render(Subject, { props });
            const amount = container.querySelector<HTMLInputElement>('input[type="number"]')!;
            const unit = container.querySelector("select")!;
            const type = (value: string) => fireEvent.input(amount, { target: { value } });
            const choose = (value: string) => fireEvent.change(unit, { target: { value } });
            const values = () => [
                new FormData(form).get("weight-magnitude"),
                new FormData(form).get("weight-unit"),
                amount.max,
            ];
            await type("30");
            await choose("kg");

            expect(values()).toEqual(["30", "kg", "300"]);
            form.reset();
            if (part === "magnitude") await type("41");
            else await choose("kg");
            form.addEventListener("reset", (e) => e.preventDefault(), { once: true });
            form.reset();
            await new Promise((resolve) => setTimeout(resolve, 0));
            expect(values()).toEqual(
                part === "magnitude" ? ["41", "[lb_av]", "660"] : ["75", "kg", "300"],
            );
            form.reset();
            await new Promise((resolve) => setTimeout(resolve, 0));
            expect(values()).toEqual(["75", "[lb_av]", "660"]);
        } finally {
            form.remove();
        }
    },
);

test.each(["single", "empty", "multiple"])(
    "a removed unit stays removed when the replacement list is %s",
    async (kind) => {
        const form = document.body.appendChild(document.createElement("form"));
        try {
            const { rerender } = render(Subject, {
                target: form,
                props: { ...base, name: "weight", magnitude: "0" },
            });
            const replace = async (options: typeof units) => rerender({ units: options });
            const select = form.querySelector("select")!;
            const read = () => [
                new FormData(form).get("weight-magnitude"),
                new FormData(form).get("weight-unit"),
                form.querySelector("input")!.max,
            ];
            await fireEvent.change(select, { target: { value: "[lb_av]" } });
            expect(read()).toEqual(["0", "[lb_av]", "660"]);
            const grams = { value: "g", label: "grams", min: 0, max: 1000, step: 1 };
            await replace(
                kind === "single" ? [units[0]] : kind === "empty" ? [] : [units[0], grams],
            );
            expect(read()).toEqual(kind === "empty" ? ["0", null, ""] : ["0", "kg", "300"]);
            await replace([...units]);
            expect(read()).toEqual(["0", "kg", "300"]);
        } finally {
            form.remove();
        }
    },
);
