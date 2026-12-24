<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import DateRange from "./DateRange.svelte";

    const { Story } = defineMeta({
        title: "Headless/DateRange",
        component: DateRange,
    });
</script>

<script lang="ts">
    const formId = $props.id();
    let start = $state("2026-05-02");
    let end = $state("2026-05-04");
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const first = canvas.getByLabelText("Departure");
        await expect(canvas.getByRole("group", { name: "Trip dates" })).toBeInTheDocument();
        const last = canvas.getByLabelText("Return");
        await userEvent.click(canvas.getByRole("button", { name: "Clear dates" }));
        await expect(first).toHaveValue("");
        await expect(last).toHaveValue("");
        const reset = canvas.getByRole("button", { name: "Reset" });
        await expect(first.form).toBe(reset.form);
        await expect(last.form).toBe(reset.form);
        await userEvent.click(reset);
        await waitFor(() =>
            expect(canvas.getByRole("status")).toHaveTextContent("2026-05-02 – 2026-05-04"),
        );
        await expect(first).toHaveValue("2026-05-02");
        await expect(last).toHaveValue("2026-05-04");
    }}
>
    <DateRange
        form={formId}
        label="Trip dates"
        startLabel="Departure"
        endLabel="Return"
        bind:start
        bind:end
    />
    <p role="status">{start} – {end}</p>
    <button
        type="button"
        onclick={() => {
            start = "";
            end = "";
        }}>Clear dates</button
    >
    <form id={formId}>
        <button type="reset">Reset</button>
    </form>
</Story>
