<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import CurrencyInput from "./CurrencyInput.svelte";
    const { Story } = defineMeta({
        title: "Headless/CurrencyInput",
        component: CurrencyInput,
    });
</script>

<script lang="ts">
    let amount = $state<number | undefined>(12.5);
    let currency = $state("EUR");
    let changed = $state(false);
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const field = canvas.getByRole("textbox", { name: "Amount" });
        await expect(field).toHaveValue("12,5");
        await userEvent.clear(field);
        await userEvent.type(field, "9,95");
        await expect(canvas.getByRole("status")).toHaveTextContent("9.95");
        await expect(canvas.getByText("Edited")).toBeVisible();
        const code = canvas.getByRole("combobox", { name: "Currency" });
        await userEvent.selectOptions(code, "JPY");
        await expect(field).toHaveAttribute("data-amount-invalid", "decimals");
        await expect(field).toHaveValue("9,95");
        await expect(canvas.getByRole("status")).toHaveTextContent("No amount");
        await userEvent.selectOptions(code, "EUR");
        await expect(canvas.getByRole("status")).toHaveTextContent("9.95");
        await userEvent.clear(field);
        await userEvent.type(field, "-1");
        await expect(field).toBeInvalid();
        await expect(field).toHaveAttribute("data-amount-out-of-range", "min");
        await userEvent.click(canvas.getByRole("button", { name: "Reset amount" }));
        await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("12.5"));
        await expect(field).toBeValid();
        await expect(field).toHaveValue("12,5");
    }}
>
    <label
        >Currency<select bind:value={currency}
            ><option value="EUR">EUR</option><option value="JPY">JPY</option></select
        ></label
    >
    <form onreset={() => (changed = false)}>
        <label
            >Amount<CurrencyInput
                name="amount"
                locale="fr-FR"
                currencyCode={currency}
                bind:value={amount}
                min={0}
                minError="Enter zero or more."
                oninput={() => (changed = true)}
            /></label
        >
        <p role="status">{amount ?? "No amount"}</p>
        {#if changed}<p>Edited</p>{/if}
        <button type="reset">Reset amount</button>
    </form>
</Story>

<Story
    name="Empty"
    args={{ label: "Price", currencyCode: "GBP", required: true }}
/>
<Story
    name="Disabled"
    args={{ label: "Price", currencyCode: "GBP", disabled: true, value: 0 }}
/>
