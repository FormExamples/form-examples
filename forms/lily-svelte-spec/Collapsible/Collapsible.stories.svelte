<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import Collapsible from "./Collapsible.svelte";
    const { Story } = defineMeta({ title: "Headless/Collapsible", component: Collapsible });
</script>

<script lang="ts">
    let locked = $state(true);
    let open = $state(false);
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const summary = canvas.getByText("Route stops");
        const status = canvas.getByRole("status");
        await userEvent.click(summary);
        await expect(status).toHaveTextContent("Closed");
        await userEvent.click(canvas.getByRole("checkbox"));
        await userEvent.click(summary);
        await waitFor(() => expect(status).toHaveTextContent("Open"));
        await userEvent.click(summary);
        await waitFor(() => expect(status).toHaveTextContent("Closed"));
    }}
>
    <label
        ><input
            type="checkbox"
            bind:checked={locked}
        /> Lock disclosure</label
    >
    <Collapsible
        bind:open
        aria-disabled={locked}
    >
        {#snippet summary()}<strong>Route stops</strong> (2){/snippet}
        <p>Walk from the station to the library.</p>
    </Collapsible>
    <output>{open ? "Open" : "Closed"}</output>
</Story>
<!-- A closed height that hydration never moves (tasks.md P96-T26): the summary is laid out as a block, never inline-flex. -->
<Story
    name="Closed height, English and Welsh"
    asChild
>
    <Collapsible summary="Show roadmap details">
        <p>More information</p>
    </Collapsible>
    <Collapsible
        summary="Dangos manylion y map ffordd a’r sefydliadau sy’n ei arwain"
        lang="cy"
    >
        <p lang="cy">Rhagor o wybodaeth</p>
    </Collapsible>
</Story>
