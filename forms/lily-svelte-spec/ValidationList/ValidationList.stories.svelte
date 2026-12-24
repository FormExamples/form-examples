<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import ValidationList from "./ValidationList.svelte";
    import ValidationListItem from "../ValidationListItem/ValidationListItem.svelte";
    import TextInput from "../TextInput/TextInput.svelte";
    const { Story } = defineMeta({ title: "Headless/ValidationList", component: ValidationList });
</script>

<script lang="ts">
    let title = $state("");
    const longEnough = $derived(title.trim().length >= 3);
    const status = $derived(!title ? "pending" : longEnough ? "passed" : "failed");
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const rules = canvas.getByRole("list", { name: "Title requirements" });
        await expect(rules).toHaveAttribute("aria-live", "polite");
        await expect(rules).toHaveAttribute("aria-atomic", "true");
        await expect(rules).toHaveTextContent("Pending");
        const title = canvas.getByRole("textbox", { name: "Title" });
        await userEvent.type(title, "A");
        await expect(rules).toHaveTextContent("Too short");
        await userEvent.type(title, "BC");
        await expect(rules).toHaveTextContent("Passed");
    }}
>
    <label>Title <TextInput bind:value={title} /></label><ValidationList
        label="Title requirements"
        atomic
        ><ValidationListItem {status}
            >At least three characters — {status === "pending"
                ? "Pending"
                : longEnough
                  ? "Passed"
                  : "Too short"}</ValidationListItem
        ></ValidationList
    >
</Story>
