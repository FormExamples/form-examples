import { flushSync, mount, unmount } from "svelte";
import { afterEach, describe, expect, test } from "vitest";
import CurrencyInput from "./CurrencyInput.svelte";

// The optional `locale` (tasks.md P54-T2): the bound value as a person in that locale means it, and unreadable text says why.
let component: ReturnType<typeof mount> | undefined;
afterEach(() => {
    if (component) unmount(component);
    component = undefined;
    document.body.innerHTML = "";
});

function setup(locale: string | undefined, currencyCode: string) {
    const props = $state({
        label: "Amount",
        currencyCode,
        locale,
        value: undefined as number | undefined,
    });
    component = mount(CurrencyInput, { target: document.body, props });
    const input = document.querySelector("input") as HTMLInputElement;
    const type = (text: string) => {
        input.value = text;
        input.dispatchEvent(new Event("input", { bubbles: true }));
        flushSync();
    };
    return { props, input, type };
}

describe("CurrencyInput locale", () => {
    test("fr-FR reads 12,50 as 12.5, a grouping space, zero and blank", () => {
        const { props, input, type } = setup("fr-FR", "EUR");
        type("12,50");
        expect(props.value).toBe(12.5);
        expect(input.hasAttribute("data-amount-invalid")).toBe(false);
        type("1 234,5");
        expect(props.value).toBe(1234.5);
        type("0");
        expect(props.value).toBe(0);
        type("");
        expect(props.value).toBeUndefined();
        expect(input.hasAttribute("data-amount-invalid")).toBe(false);
    });

    test("a zero-decimal currency refuses decimals, says why, and keeps the text", () => {
        const { props, input, type } = setup("ja-JP", "JPY");
        type("500");
        expect(props.value).toBe(500);
        type("12.5");
        expect(props.value).toBeUndefined();
        expect(input.getAttribute("data-amount-invalid")).toBe("decimals");
        expect(input.value).toBe("12.5");
    });

    test("without a locale, 12,50 is unreadable and says so rather than passing for empty", () => {
        const { props, input, type } = setup(undefined, "EUR");
        type("12.50");
        expect(props.value).toBe(12.5);
        type("12,50");
        expect(props.value).toBeUndefined();
        expect(input.getAttribute("data-amount-invalid")).toBe("not-a-number");
    });

    test("a value set from outside replaces the text and clears the reason", () => {
        const { props, input, type } = setup("fr-FR", "EUR");
        type("abc");
        expect(input.getAttribute("data-amount-invalid")).toBe("not-a-number");
        props.value = 7.25;
        flushSync();
        expect(input.value).toBe("7,25");
        expect(input.hasAttribute("data-amount-invalid")).toBe(false);
        props.value = undefined;
        flushSync();
        expect(input.value).toBe("");
    });
});

describe("CurrencyInput outside values (tasks.md P65-T1)", () => {
    test("a prefilled fraction is written for the locale and keeps its size when edited", () => {
        const { props, input, type } = setup("de-DE", "EUR");
        props.value = 12.5;
        flushSync();
        expect(input.value).toBe("12,5");
        type(input.value + "1");
        expect(props.value).toBe(12.51);
    });
});

describe("CurrencyInput follows its parent (tasks.md P65-T5)", () => {
    test("an edit, its echo, then an undo shows the earlier value", () => {
        const { props, input, type } = setup(undefined, "EUR");
        props.value = 10;
        flushSync();
        type("20");
        props.value = 20;
        flushSync();
        expect(input.value).toBe("20");
        props.value = 10;
        flushSync();
        expect(input.value).toBe("10");
    });

    test("a currency change revalidates a draft without rewriting typed digits", () => {
        const { props, input, type } = setup("en-GB", "EUR");
        type("2.50");
        expect(props.value).toBe(2.5);
        props.currencyCode = "JPY";
        flushSync();
        expect(input.getAttribute("data-amount-invalid")).toBe("decimals");
        expect(input.value).toBe("2.50");
        expect(props.value).toBeUndefined();
        props.currencyCode = "EUR";
        flushSync();
        expect(input.hasAttribute("data-amount-invalid")).toBe(false);
        expect(props.value).toBe(2.5);
    });
});

test.each(["invalid", "readable", "immediate", "same"])(
    "an external reset keeps the amount and draft in sync (%s)",
    async (mode) => {
        const form = document.body.appendChild(document.createElement("form"));
        form.id = "payment";
        const props = $state({
            label: "Amount",
            currencyCode: "EUR",
            locale: "fr-FR",
            name: "amount",
            form: form.id,
            value: 12.5 as number | undefined,
            max: 20,
            maxError: "Too high",
        });
        component = mount(CurrencyInput, { target: document.body, props });
        flushSync();
        const input = document.querySelector("input")!;
        const edit = (text: string) => {
            input.value = text;
            input.dispatchEvent(new Event("input", { bubbles: true }));
            flushSync();
        };
        edit(mode === "invalid" ? "?" : "35,75");
        if (mode === "invalid") expect(input.dataset.amountInvalid).toBe("not-a-number");
        else expect(input.validationMessage).toBe("Too high");
        form.reset();
        if (mode === "immediate") edit("17,25");
        if (mode === "same") edit("12,5");
        await new Promise<void>((resolve) => setTimeout(() => setTimeout(resolve, 0), 0));
        flushSync();
        expect(props.value).toBe(mode === "immediate" ? 17.25 : 12.5);
        expect(input.hasAttribute("data-amount-invalid")).toBe(false);
        expect(input.validationMessage).toBe("");
        props.locale = "en-GB";
        flushSync();
        expect(input.value).toBe(mode === "immediate" ? "17.25" : "12.5");
        expect(new FormData(form).get("amount")).toBe(input.value);
        if (mode === "same") {
            props.currencyCode = "JPY";
            flushSync();
            expect(input.dataset.amountInvalid).toBe("decimals");
            expect(props.value).toBeUndefined();
        }
    },
);
