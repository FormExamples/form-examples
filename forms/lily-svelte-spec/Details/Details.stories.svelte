<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import Details from "./Details.svelte";
    const { Story } = defineMeta({ title: "Headless/Details", component: Details });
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
        const summary = canvas.getByText("Travel directions");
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
    <Details
        summary="Travel directions"
        printOpen
        bind:open
        aria-disabled={locked}
    >
        <p>Walk from the station to the library.</p>
    </Details>
    <output>{open ? "Open" : "Closed"}</output>
</Story>
