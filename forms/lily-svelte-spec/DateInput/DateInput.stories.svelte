<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import DateInput from "./DateInput.svelte";

    const { Story } = defineMeta({
        title: "Headless/DateInput",
        component: DateInput,
    });
</script>

<script lang="ts">
    let value = $state("2027-03-02");
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const field = canvas.getByLabelText("Arrival date");
        await expect(field).toHaveAccessibleName("Arrival date");
        await userEvent.click(canvas.getByRole("button", { name: "Use 2027-03-03" }));
        await expect(canvas.getByRole("status")).toHaveTextContent("2027-03-03");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("2027-03-02"));
        await expect(field).toHaveValue("2027-03-02");
    }}
>
    <form>
        <label
            >Arrival date<DateInput
                bind:value
                name="setting"
            /></label
        >
        <p role="status">{value}</p>
        <button
            type="button"
            onclick={() => (value = "2027-03-03")}>Use 2027-03-03</button
        >
        <button type="reset">Reset</button>
    </form>
</Story>

<Story
    name="Disabled"
    args={{ label: "Arrival date", disabled: true, value: "2027-03-02" }}
/>
