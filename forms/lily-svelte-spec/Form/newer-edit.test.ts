// Between a native reset and the callback that follows it, a newer value must win, in every composite field.
import { fireEvent, render } from "@testing-library/svelte";
import { createRawSnippet, type Component } from "svelte";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import Autosuggest from "../Autosuggest/Autosuggest.svelte";
import BodyMap from "../BodyMap/BodyMap.svelte";
import Command from "../Command/Command.svelte";
import CurrencyInput from "../CurrencyInput/CurrencyInput.svelte";
import DateField from "../DateField/DateField.svelte";
import MentionsInput from "../MentionsInput/MentionsInput.svelte";
import NumericRatingScalePicker from "../NumericRatingScalePicker/NumericRatingScalePicker.svelte";
import PinInputDiv from "../PinInputDiv/PinInputDiv.svelte";
import QuantityInputDiv from "../QuantityInputDiv/QuantityInputDiv.svelte";
import RangeFieldset from "../RangeFieldset/RangeFieldset.svelte";
import SwitchButton from "../SwitchButton/SwitchButton.svelte";
import WheelPicker from "../WheelPicker/WheelPicker.svelte";
import { resetEdits } from "./isolated-reset";

let form: HTMLFormElement;
beforeEach(() => {
    vi.useFakeTimers();
    form = document.createElement("form");
    document.body.append(form);
});
afterEach(() => {
    vi.useRealTimers();
    form.remove();
});

/** Mount in the form; `bound` holds what the bound props are set to. */
function mount(component: unknown, props: Record<string, unknown>, bound: Record<string, unknown>) {
    const all: Record<string, unknown> = { label: "Field", ...props };
    for (const prop of Object.keys(bound))
        Object.defineProperty(all, prop, {
            configurable: true,
            enumerable: true,
            get: () => bound[prop],
            set: (next) => (bound[prop] = next),
        });
    return render(component as Component, { target: form, props: all });
}
const settle = () => vi.runOnlyPendingTimersAsync();
async function type(input: HTMLInputElement, value: string) {
    input.value = value;
    await fireEvent.input(input);
}

test.each([
    ["Autosuggest", Autosuggest, "First", "Second", "99"],
    ["Command", Command, "First", "Second", "99"],
    ["MentionsInput", MentionsInput, "First", "Second", "99"],
    // Its amount changes with an input event only, so it stays at the one typed.
    ["CurrencyInput", CurrencyInput, 12, "34", "34"],
])(
    "%s: a value a script writes after the reset is not overwritten",
    async (_n, component, first, typed, kept) => {
        const bound = { value: first as unknown };
        mount(component, { currencyCode: "EUR", locale: "en-IE" }, bound);
        const input = form.querySelector("input")!;
        await type(input, typed);
        form.reset();
        input.value = "99";
        await settle();
        expect(input.value).toBe("99");
        expect(String(bound.value)).toBe(kept);
        form.reset();
        await settle();
        expect(bound.value).toBe(first);
    },
);

test("Command keeps its highlighted option when a script puts the same text back", async () => {
    const children = createRawSnippet(() => ({
        render: () => '<div role="option" id="open">Open</div>',
    }));
    mount(Command, { children }, { value: "" });
    const input = form.querySelector("input")!;
    await type(input, "o");
    await fireEvent.keyDown(input, { key: "ArrowDown" });
    expect(input.getAttribute("aria-activedescendant")).toBe("open");
    form.reset();
    input.value = "o";
    await settle();
    expect(input.getAttribute("aria-activedescendant")).toBe("open");
});

// The page's own reset listener often changes a prop, so the component renders before its state is put back (tasks.md P99-T15).
const press = (selector: string) => async () =>
    void (await fireEvent.click(form.querySelector(selector)!));
const region = createRawSnippet(() => ({
    render: () => '<svg><path data-region="arm" /></svg>',
}));
test.each<
    [string, unknown, Record<string, unknown>, Record<string, unknown>, () => Promise<unknown>]
>([
    [
        "BodyMap",
        BodyMap,
        { regions: [{ id: "arm", label: "Arm" }], figure: region },
        { selected: [] },
        press("input"),
    ],
    [
        "CurrencyInput",
        CurrencyInput,
        { currencyCode: "EUR", locale: "en-IE" },
        { value: 12 },
        () => type(form.querySelector("input")!, "34"),
    ],
    [
        "DateField",
        DateField,
        { dayLabel: "Day", monthLabel: "Month", yearLabel: "Year" },
        { value: "2026-01-02" },
        () => type(form.querySelector(".date-field-year")!, "2031"),
    ],
    [
        "NumericRatingScalePicker",
        NumericRatingScalePicker,
        { min: 0, max: 3 },
        { value: 1 },
        press("input[value='3']"),
    ],
    [
        "QuantityInputDiv",
        QuantityInputDiv,
        { units: [{ value: "kg", label: "kg" }] },
        { magnitude: "70", unit: "kg" },
        () => type(form.querySelector("input")!, "82"),
    ],
    [
        "RangeFieldset",
        RangeFieldset,
        { legend: "Ages", minimumLabel: "From", maximumLabel: "To" },
        { minimum: 20, maximum: 80 },
        () => type(form.querySelector("input")!, "30"),
    ],
    ["SwitchButton", SwitchButton, { name: "reminders" }, { checked: false }, press("button")],
])(
    "%s: a render between the reset and its restoration does not lose the reset",
    async (_name, component, props, first, change) => {
        const bound = { ...first };
        const { rerender } = mount(component, props, bound);
        await change();
        expect(bound).not.toEqual(first);
        form.reset();
        await rerender({ class: "changed" });
        await settle();
        expect(bound).toEqual(first);
    },
);

describe("DateField", () => {
    test("goes back to its first date, or to none", async () => {
        for (const first of ["2026-01-02", ""]) {
            const bound = { value: first };
            const { unmount } = mount(
                DateField,
                { dayLabel: "Day", monthLabel: "Month", yearLabel: "Year" },
                bound,
            );
            await type(form.querySelector(".date-field-year")!, "2031");
            await type(form.querySelector(".date-field-month")!, "4");
            await type(form.querySelector(".date-field-day")!, "5");
            expect(bound.value).toBe("2031-04-05");
            form.reset();
            await settle();
            expect(bound.value).toBe(first);
            unmount();
        }
    });
});

test("RangeFieldset: moving the upper thumb after the reset keeps that move", async () => {
    const bound = { minimum: 20, maximum: 80 };
    mount(RangeFieldset, { minimumLabel: "From", maximumLabel: "To", min: 0, max: 100 }, bound);
    const [lower, upper] = form.querySelectorAll("input");
    await type(lower, "30");
    form.reset();
    await type(upper, "60");
    await settle();
    expect(bound).toEqual({ minimum: 20, maximum: 60 });
});

describe("PinInputDiv", () => {
    test("a digit typed after the reset is kept, unless its box has gone", async () => {
        const bound = { value: "1234" };
        const { rerender } = mount(PinInputDiv, { length: 4 }, bound);
        form.reset();
        await type(form.querySelectorAll("input")[3], "9");
        await type(form.querySelectorAll("input")[0], "8");
        await rerender({ length: 3 });
        await settle();
        expect(bound.value).toBe("823");
        expect([...form.querySelectorAll("input")].map((i) => i.value)).toEqual(["8", "2", "3"]);
    });

    test("a length that is not a number gives four boxes", () => {
        mount(PinInputDiv, { length: Number.NaN }, { value: "" });
        expect(form.querySelectorAll("input")).toHaveLength(4);
    });

    test("a paste with no clipboard is left to the browser", async () => {
        mount(PinInputDiv, {}, { value: "12" });
        expect(await fireEvent.paste(form.querySelector("input")!)).toBe(true);
    });
});

test("QuantityInputDiv with no units resets its number and has no unit", async () => {
    const bound = { magnitude: "5", unit: "" };
    mount(QuantityInputDiv, { magnitudeLabel: "Dose", unitLabel: "Unit", units: [] }, bound);
    await type(form.querySelector("input")!, "7");
    expect(bound.magnitude).toBe("7");
    form.reset();
    await settle();
    expect(bound).toEqual({ magnitude: "5", unit: "" });
});

test("WheelPicker: a typed letter that matches nothing, straight after a reset, still resets", async () => {
    const bound = { value: "b" };
    mount(
        WheelPicker,
        { name: "x", options: ["a", "b", "c"].map((value) => ({ value, label: value })) },
        bound,
    );
    const list = form.querySelector('[role="listbox"]')!;
    await fireEvent.keyDown(list, { key: "c" });
    expect(bound.value).toBe("c");
    form.reset();
    await fireEvent.keyDown(list, { key: "z" });
    expect(bound.value).toBe("b");
});

test("WheelPicker: a press on an option that has just gone chooses nothing", async () => {
    const options = ["a", "b"].map((value) => ({ value, label: value }));
    const bound = { value: "a", options };
    mount(WheelPicker, {}, bound);
    // The press lands before the shorter list has been drawn.
    bound.options = options.slice(0, 1);
    await fireEvent.click(form.querySelectorAll('[role="option"]')[1]);
    expect(bound.value).toBe("a");
});

describe("resetEdits", () => {
    test("a reset event from inside the form is not the form's own", async () => {
        // Svelte's own reset listener reads the target's elements.
        const inner = Object.assign(form.appendChild(document.createElement("div")), {
            elements: [],
        });
        const restore = vi.fn();
        const edits = resetEdits<string>();
        const stop = edits.listen(form, restore);
        const innerReset = () => inner.dispatchEvent(new Event("reset", { bubbles: true }));
        innerReset();
        await settle();
        expect(restore).not.toHaveBeenCalled();
        // Nor does it forget what was edited since the form's own reset.
        form.reset();
        edits.record("year");
        innerReset();
        await settle();
        expect(restore).toHaveBeenCalledExactlyOnceWith(new Set(["year"]));
        stop();
    });

    test("a consumer that stops the reset event does not stop the fields following the reset", async () => {
        form.addEventListener("reset", (event) => event.stopImmediatePropagation());
        const restore = vi.fn();
        const edits = resetEdits<string>();
        const stop = edits.listen(form, restore);
        form.reset();
        edits.record("year");
        await settle();
        expect(restore).toHaveBeenCalledExactlyOnceWith(new Set(["year"]));
        stop();
    });
});

describe("Autosuggest keys and presses", () => {
    const suggestions = [
        { value: "a", label: "Aspirin" },
        { value: "b", label: "Bisoprolol" },
    ];

    test("Escape with nothing to close is left to the page", async () => {
        mount(Autosuggest, { suggestions: [] }, { value: "" });
        const input = form.querySelector("input")!;
        await type(input, "a");
        expect(await fireEvent.keyDown(input, { key: "Escape" })).toBe(true);
    });

    test("a press on a suggestion that has just gone chooses nothing", async () => {
        const onSelect = vi.fn();
        const bound = { value: "", suggestions };
        mount(Autosuggest, { onSelect }, bound);
        await type(form.querySelector("input")!, "b");
        bound.suggestions = suggestions.slice(0, 1);
        await fireEvent.click(form.querySelectorAll('[role="option"]')[1]);
        expect(onSelect).not.toHaveBeenCalled();
    });
});
