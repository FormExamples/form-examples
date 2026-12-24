<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import UrlInput from "./UrlInput.svelte";

    const { Story } = defineMeta({
        title: "Headless/UrlInput",
        component: UrlInput,
    });
</script>

<script lang="ts">
    let value = $state("https://example.org");
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const field = canvas.getByLabelText("Website");
        await expect(field).toHaveAttribute("type", "url");
        await expect(field).toHaveAccessibleName("Website");
        await userEvent.clear(field);
        await userEvent.type(field, "https://example.org/help");
        await expect(field).toHaveValue("https://example.org/help");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await waitFor(() =>
            expect(canvas.getByRole("status")).toHaveTextContent("https://example.org"),
        );
        await expect(field).toHaveValue("https://example.org");
    }}
>
    <form>
        <label
            >Website<UrlInput
                name="url"
                autocomplete="url"
                bind:value
            /></label
        >
        <p role="status">{value}</p>
        <button type="reset">Reset</button>
    </form>
</Story>

<Story
    name="Disabled"
    args={{ label: "Website", value: "https://example.org", disabled: true }}
/>
