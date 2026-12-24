import { fireEvent, render, screen } from "@testing-library/svelte";
import { describe, expect, test } from "vitest";
import CurrencyInput from "./CurrencyInput.svelte";

describe("CurrencyInput", () => {
    test("renders an input with the base class", () => {
        render(CurrencyInput, { props: { label: "Test", currencyCode: "EUR" } });
        const el = screen.getByLabelText("Test");
        expect(el.tagName).toBe("INPUT");
        expect(el.getAttribute("class")).toContain("currency-input");
    });

    test("uses type=text and inputmode=decimal", () => {
        render(CurrencyInput, { props: { label: "Test", currencyCode: "EUR" } });
        const el = screen.getByLabelText("Test");
        expect(el.getAttribute("type")).toBe("text");
        expect(el.getAttribute("inputmode")).toBe("decimal");
    });

    test("exposes the currencyCode via data attribute", () => {
        render(CurrencyInput, { props: { label: "Test", currencyCode: "JPY" } });
        expect(screen.getByLabelText("Test").getAttribute("data-currency-code")).toBe("JPY");
    });

    test("never defaults currencyCode (no USD assumed)", () => {
        render(CurrencyInput, { props: { label: "Test" } as any });
        const el = screen.getByLabelText("Test");
        expect(el.hasAttribute("data-currency-code")).toBe(false);
        expect(el.outerHTML).not.toContain("USD");
    });

    test("displays the value prop and parses typed input", async () => {
        render(CurrencyInput, { props: { label: "Test", currencyCode: "EUR", value: 5 } });
        const el = screen.getByLabelText("Test") as HTMLInputElement;
        expect(el.value).toBe("5");
        await fireEvent.input(el, { target: { value: "12.5" } });
        expect(el.value).toBe("12.5");
    });

    test("applies disabled", () => {
        render(CurrencyInput, { props: { label: "Test", currencyCode: "EUR", disabled: true } });
        expect((screen.getByLabelText("Test") as HTMLInputElement).disabled).toBe(true);
    });

    test("clearing the field leaves no amount, not zero", async () => {
        render(CurrencyInput, { props: { label: "Amount", currencyCode: "EUR", value: 5 } });
        const el = screen.getByRole("textbox") as HTMLInputElement;
        await fireEvent.input(el, { target: { value: "  " } });
        // No amount, and nothing wrong with an empty field; the text is left as typed (P54-T2).
        expect(el.hasAttribute("data-amount-invalid")).toBe(false);
        expect(el.value).toBe("  ");
    });

    test("non-numeric input leaves no amount, keeps the text and says why", async () => {
        render(CurrencyInput, { props: { label: "Amount", currencyCode: "EUR", value: 5 } });
        const el = screen.getByRole("textbox") as HTMLInputElement;
        await fireEvent.input(el, { target: { value: "abc" } });
        expect(el.value).toBe("abc");
        expect(el.getAttribute("data-amount-invalid")).toBe("not-a-number");
    });
});

describe("CurrencyInput limits", () => {
    test("min and max hold the amount, at and just outside each, with a decimal comma (tasks.md P65-T18)", async () => {
        const props = {
            label: "Amount",
            currencyCode: "EUR",
            locale: "fr-FR",
            min: 1.5,
            max: 1000,
            minError: "Peu",
            maxError: "Trop",
        };
        const { rerender } = render(CurrencyInput, { props });
        const el = screen.getByRole("textbox") as HTMLInputElement;
        for (const [text, issue, message] of [
            ["1,50", null, ""],
            ["1,49", "min", "Peu"],
            ["1000", null, ""],
            ["1000,01", "max", "Trop"],
        ]) {
            await fireEvent.input(el, { target: { value: text } });
            expect(el.getAttribute("data-amount-out-of-range")).toBe(issue);
            expect(el.validationMessage).toBe(message);
            expect(el.value).toBe(text);
        }
        await rerender({ ...props, max: 2000 });
        expect(el.hasAttribute("data-amount-out-of-range")).toBe(false);
        expect(el.validationMessage).toBe("");
    });
});

describe("CurrencyInput locale changes (the Roadmaps audit, 2026-12-16)", () => {
    test("a new locale rewrites a readable amount in its separators, so the text reads back as the value", async () => {
        const { rerender } = render(CurrencyInput, {
            props: { label: "Amount", currencyCode: "EUR", locale: "en-GB", value: 1234.5 },
        });
        const input = screen.getByRole("textbox") as HTMLInputElement;
        const before = input.value;
        await rerender({ label: "Amount", currencyCode: "EUR", locale: "fr-FR", value: 1234.5 });
        expect(input.value).not.toBe(before);
        expect(input.value).toContain(",5");
    });

    test("text that could not be read stays as typed when the locale changes", async () => {
        const { rerender } = render(CurrencyInput, {
            props: { label: "Amount", currencyCode: "EUR", locale: "en-GB" },
        });
        const input = screen.getByRole("textbox") as HTMLInputElement;
        await fireEvent.input(input, { target: { value: "12abc" } });
        await rerender({ label: "Amount", currencyCode: "EUR", locale: "fr-FR" });
        expect(input.value).toBe("12abc");
    });

    test("an external reset uses the current locale and clears an invalid draft", async () => {
        const form = document.body.appendChild(document.createElement("form"));
        form.id = "payment-form";
        try {
            const { getByRole, rerender } = render(CurrencyInput, {
                props: {
                    label: "Amount",
                    value: 12.5,
                    form: form.id,
                    currencyCode: "EUR",
                    locale: "en-GB",
                },
            });
            const amount = getByRole("textbox") as HTMLInputElement;
            await rerender({ locale: "fr-FR" });
            await fireEvent.input(amount, { target: { value: "?" } });
            expect(amount.dataset.amountInvalid).toBe("not-a-number");
            form.reset();
            await new Promise((resolve) => setTimeout(resolve, 0));
            expect(amount.value).toBe("12,5");
            expect(amount.hasAttribute("data-amount-invalid")).toBe(false);
        } finally {
            form.remove();
        }
    });
});
