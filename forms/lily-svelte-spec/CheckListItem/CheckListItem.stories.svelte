<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import { createRawSnippet } from "svelte";
    import CheckListItem from "./CheckListItem.svelte";

    const description = createRawSnippet(() => ({
        render: () => "<span>Owned by the heart team</span>",
    }));

    const { Story } = defineMeta({
        title: "Headless/CheckListItem",
        component: CheckListItem,
    });
</script>

<script lang="ts">
    let checked = $state(true);
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
>
    <span>List item</span>
</Story>

<Story
    name="CheckedWithDescription"
    args={{ checked: true, name: "roadmap", value: "rm-102", description }}
    tags={["autodocs", "!dev"]}
>
    <span>Cardiac care</span>
</Story>

<Story
    name="Restore the initial choice"
    asChild
    play={async ({ canvas, userEvent }) => {
        const box = canvas.getByRole("checkbox", { name: "Pack tickets" });
        await expect(box).toBeChecked();
        await userEvent.click(box);
        await expect(canvas.getByRole("status")).toHaveTextContent("Off");

        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("On"));
        await expect(box).toBeChecked();
    }}
>
    <form>
        <ul>
            <CheckListItem
                name="packed"
                value="tickets"
                bind:checked>Pack tickets</CheckListItem
            >
        </ul>
        <p role="status">{checked ? "On" : "Off"}</p>
        <button type="reset">Reset</button>
    </form>
</Story>
