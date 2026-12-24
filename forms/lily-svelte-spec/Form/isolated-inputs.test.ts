// Svelte hears native form resets on the document only, so a form in a shadow tree needs each field to follow its own form.
import { fireEvent, render } from "@testing-library/svelte";
import { createRawSnippet, type Component } from "svelte";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import AngleSliderRangeInput from "../AngleSliderRangeInput/AngleSliderRangeInput.svelte";
import ChatComposer from "../ChatComposer/ChatComposer.svelte";
import ColorInput from "../ColorInput/ColorInput.svelte";
import DateInput from "../DateInput/DateInput.svelte";
import DateRange from "../DateRange/DateRange.svelte";
import DateTimeLocalInput from "../DateTimeLocalInput/DateTimeLocalInput.svelte";
import DateTimeNowInput from "../DateTimeNowInput/DateTimeNowInput.svelte";
import Editable from "../Editable/Editable.svelte";
import EmailInput from "../EmailInput/EmailInput.svelte";
import Input from "../Input/Input.svelte";
import MonthInput from "../MonthInput/MonthInput.svelte";
import NumberInput from "../NumberInput/NumberInput.svelte";
import PasswordInput from "../PasswordInput/PasswordInput.svelte";
import RangeInput from "../RangeInput/RangeInput.svelte";
import SearchInput from "../SearchInput/SearchInput.svelte";
import Slider from "../Slider/Slider.svelte";
import TelInput from "../TelInput/TelInput.svelte";
import TextAreaInput from "../TextAreaInput/TextAreaInput.svelte";
import TextInputWithSearch from "../TextInputWithSearch/TextInputWithSearch.svelte";
import ThemeSelect from "../ThemeSelect/ThemeSelect.svelte";
import TimeInput from "../TimeInput/TimeInput.svelte";
import TimePickerInput from "../TimePickerInput/TimePickerInput.svelte";
import UrlInput from "../UrlInput/UrlInput.svelte";
import WeekInput from "../WeekInput/WeekInput.svelte";

beforeEach(() => {
    vi.useFakeTimers();
});
afterEach(() => {
    vi.useRealTimers();
    document.body.replaceChildren();
});

type Case = {
    component: unknown;
    props?: Record<string, unknown>;
    // The bound prop of each field, in order, with its first and its edited value.
    fields: [prop: string, first: unknown, edited: string][];
    // What a reset gives, for a field that declares no native default.
    after?: unknown;
};
const one = (component: unknown, first: unknown, edited: string, props = {}): Case => ({
    component,
    props,
    fields: [["value", first, edited]],
});
const cases: Record<string, Case> = {
    AngleSliderRangeInput: one(AngleSliderRangeInput, 90, "45"),
    ChatComposer: one(ChatComposer, "Hello", "Bye", { sendLabel: "Send", stopLabel: "Stop" }),
    ColorInput: one(ColorInput, "#ff0000", "#00ff00"),
    DateInput: one(DateInput, "2026-01-02", "2026-03-04"),
    DateRange: {
        component: DateRange,
        props: { startLabel: "From", endLabel: "To" },
        fields: [
            ["start", "2026-01-02", "2026-01-03"],
            ["end", "2026-02-02", "2026-02-03"],
        ],
    },
    DateTimeLocalInput: one(DateTimeLocalInput, "2026-01-02T10:00", "2026-03-04T11:30"),
    DateTimeNowInput: {
        component: DateTimeNowInput,
        props: { dateLabel: "Date", timeLabel: "Time", nowLabel: "Now" },
        fields: [
            ["dateValue", "2026-01-02", "2026-01-03"],
            ["timeValue", "10:00", "11:30"],
        ],
    },
    EmailInput: one(EmailInput, "a@example.org", "b@example.org"),
    Input: { ...one(Input, "First", "Second"), after: "" },
    MonthInput: one(MonthInput, "2026-01", "2026-02"),
    NumberInput: one(NumberInput, 5, "7"),
    // A password is never written to the value attribute, so its native default is empty.
    PasswordInput: { ...one(PasswordInput, "first", "second"), after: "" },
    RangeInput: one(RangeInput, 20, "70"),
    SearchInput: one(SearchInput, "First", "Second"),
    Slider: one(Slider, 20, "70"),
    TelInput: one(TelInput, "029 2000 0000", "029 2000 0001"),
    TextAreaInput: one(TextAreaInput, "First", "Second"),
    TextInputWithSearch: one(TextInputWithSearch, "First", "Second", { searchLabel: "Search" }),
    TimeInput: one(TimeInput, "10:00", "11:30"),
    TimePickerInput: one(TimePickerInput, "10:00", "11:30"),
    UrlInput: one(UrlInput, "https://example.org/a", "https://example.org/b"),
    WeekInput: one(WeekInput, "2026-W01", "2026-W02"),
};

/** Mount inside a form in a shadow tree, recording what each bound prop is set to. */
function mount({ component, props, fields }: Case) {
    const host = document.createElement("div");
    document.body.append(host);
    const shadow = host.attachShadow({ mode: "open" });
    const form = document.createElement("form");
    shadow.append(form);
    const bound: Record<string, unknown> = Object.fromEntries(
        fields.map(([p, first]) => [p, first]),
    );
    const all: Record<string, unknown> = { label: "Field", ...props };
    for (const [prop] of fields)
        Object.defineProperty(all, prop, {
            configurable: true,
            enumerable: true,
            get: () => bound[prop],
            set: (next) => (bound[prop] = next),
        });
    render(component as Component, { target: form, props: all });
    const inputs = [...form.querySelectorAll<HTMLInputElement>("input, textarea")];
    // ChatComposer brings its own form.
    return { form: inputs[0].form!, bound, inputs };
}

test.each(Object.entries(cases))(
    "%s follows a form reset in a shadow tree",
    async (_name, entry) => {
        const { form, bound, inputs } = mount(entry);
        for (const [i, [, , edited]] of entry.fields.entries()) {
            inputs[i].value = edited;
            await fireEvent.input(inputs[i]);
        }
        for (const [prop, , edited] of entry.fields) expect(String(bound[prop])).toBe(edited);
        form.reset();
        await vi.runOnlyPendingTimersAsync();
        for (const [prop, first] of entry.fields)
            expect(bound[prop]).toBe("after" in entry ? entry.after : first);
    },
);

test("a NumberInput with no first value goes back to undefined, and clearing it does too", async () => {
    const { form, bound, inputs } = mount({
        component: NumberInput,
        fields: [["value", undefined, "7"]],
    });
    inputs[0].value = "7";
    await fireEvent.input(inputs[0]);
    expect(bound.value).toBe(7);
    inputs[0].value = "";
    await fireEvent.input(inputs[0]);
    expect(bound.value).toBeUndefined();
    inputs[0].value = "8";
    await fireEvent.input(inputs[0]);
    form.reset();
    await vi.runOnlyPendingTimersAsync();
    expect(bound.value).toBeUndefined();
});

test("an Input of type number keeps its value as text, and an empty one is an empty string", async () => {
    const { bound, inputs } = mount({
        component: Input,
        props: { type: "number" },
        fields: [["value", "1.5", "2.50"]],
    });
    expect(inputs[0].value).toBe("1.5");
    inputs[0].value = "2.5";
    await fireEvent.input(inputs[0]);
    expect(bound.value).toBe("2.5");
    inputs[0].value = "";
    await fireEvent.input(inputs[0]);
    expect(bound.value).toBe("");
});

test("ThemeSelect follows a form reset in a shadow tree", async () => {
    const options = ["light", "dark"].map((v) => `<option value="${v}">${v}</option>`).join("");
    const host = document.createElement("div");
    document.body.append(host);
    const form = document.createElement("form");
    host.attachShadow({ mode: "open" }).append(form);
    let value: unknown = "light";
    render(ThemeSelect as unknown as Component, {
        target: form,
        props: {
            label: "Theme",
            children: createRawSnippet(() => ({
                render: () => `<optgroup label="All">${options}</optgroup>`,
            })),
            get value() {
                return value;
            },
            set value(next) {
                value = next;
            },
        } as Record<string, unknown>,
    });
    const select = form.querySelector("select")!;
    select.value = "dark";
    await fireEvent.change(select);
    expect(value).toBe("dark");
    // A raw snippet's options carry no Svelte value; mark the native default by hand.
    select.options[0].defaultSelected = true;
    form.reset();
    await vi.runOnlyPendingTimersAsync();
    expect(value).toBe("light");
});

test("Editable's draft follows a form reset in a shadow tree, and Enter then keeps the first value", async () => {
    const { form, bound, inputs } = mount({
        component: Editable,
        props: { editing: true },
        fields: [["value", "First", "Second"]],
    });
    inputs[0].value = "Second";
    await fireEvent.input(inputs[0]);
    form.reset();
    await vi.runOnlyPendingTimersAsync();
    await fireEvent.keyDown(form.querySelector("input")!, { key: "Enter" });
    expect(bound.value).toBe("First");
});
