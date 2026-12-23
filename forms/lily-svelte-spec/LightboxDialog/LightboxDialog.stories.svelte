<script
    module
    lang="ts"
>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import LightboxDialog from "./LightboxDialog.svelte";
    const { Story } = defineMeta({
        title: "Headless/LightboxDialog",
        component: LightboxDialog,
    });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
>
    <LightboxDialog
        label="Harbour at dawn, photo 1 of 3"
        closeLabel="Close"
        previousLabel="Previous photo"
        nextLabel="Next photo"
        open
    >
        <p>The picture goes here.</p>
        {#snippet caption()}Boats moored in the harbour at dawn.{/snippet}
    </LightboxDialog>
</Story>
