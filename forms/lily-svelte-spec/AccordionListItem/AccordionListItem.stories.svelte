<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import AccordionListItem from "./AccordionListItem.svelte";
    import AccordionList from "../AccordionList/AccordionList.svelte";
    const { Story } = defineMeta({
        title: "Headless/AccordionListItem",
        component: AccordionListItem,
    });
</script>

<script lang="ts">
    let open = $state(false);
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const summary = canvas.getByText("Tracking");
        await userEvent.click(canvas.getByRole("button", { name: "Show tracking" }));
        await expect(summary.closest("details")).toHaveAttribute("open");
        await userEvent.click(summary);
        await waitFor(() =>
            expect(canvas.getByRole("button", { name: "Show tracking" })).toBeVisible(),
        );
        const locked = canvas.getByText("Change address");
        await userEvent.click(locked);
        await expect(locked.closest("details")).not.toHaveAttribute("open");
    }}
>
    <AccordionList label="Delivery">
        <AccordionListItem bind:open>
            <summary>Tracking</summary>
            <p>Check the dispatch email.</p>
        </AccordionListItem>
        <AccordionListItem aria-disabled="true">
            <summary>Change address</summary>
            <p>Address options</p>
        </AccordionListItem>
    </AccordionList>
    <button
        type="button"
        onclick={() => (open = !open)}>{open ? "Hide tracking" : "Show tracking"}</button
    >
</Story>
