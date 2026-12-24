<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import MonthInput from "./MonthInput.svelte";

    const { Story } = defineMeta({
        title: "Headless/MonthInput",
        component: MonthInput,
    });
</script>

<script lang="ts">
    let value = $state("2027-04");
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const field = canvas.getByLabelText("Billing month");
        await expect(field).toHaveAccessibleName("Billing month");
        await userEvent.click(canvas.getByRole("button", { name: "Use 2027-05" }));
        await expect(canvas.getByRole("status")).toHaveTextContent("2027-05");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("2027-04"));
        await expect(field).toHaveValue("2027-04");
    }}
>
    <form>
        <label
            >Billing month<MonthInput
                bind:value
                name="setting"
            /></label
        >
        <p role="status">{value}</p>
        <button
            type="button"
            onclick={() => (value = "2027-05")}>Use 2027-05</button
        >
        <button type="reset">Reset</button>
    </form>
</Story>

<Story
    name="Disabled"
    args={{ label: "Billing month", disabled: true, value: "2027-04" }}
/>
