<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import WeekInput from "./WeekInput.svelte";

    const { Story } = defineMeta({
        title: "Headless/WeekInput",
        component: WeekInput,
    });
</script>

<script lang="ts">
    let value = $state("2027-W09");
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const field = canvas.getByLabelText("Reporting week");
        await expect(field).toHaveAccessibleName("Reporting week");
        await userEvent.click(canvas.getByRole("button", { name: "Use 2027-W10" }));
        await expect(canvas.getByRole("status")).toHaveTextContent("2027-W10");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("2027-W09"));
        await expect(field).toHaveValue("2027-W09");
    }}
>
    <form>
        <label
            >Reporting week<WeekInput
                bind:value
                name="setting"
            /></label
        >
        <p role="status">{value}</p>
        <button
            type="button"
            onclick={() => (value = "2027-W10")}>Use 2027-W10</button
        >
        <button type="reset">Reset</button>
    </form>
</Story>

<Story
    name="Disabled"
    args={{ label: "Reporting week", disabled: true, value: "2027-W09" }}
/>
