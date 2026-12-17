<script
    module
    lang="ts"
>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import CookieBanner from "./CookieBanner.svelte";
    const { Story } = defineMeta({
        title: "Headless/CookieBanner",
        component: CookieBanner,
    });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
>
    <CookieBanner
        label="Cookies on Example Service"
        acceptLabel="Accept additional cookies"
        rejectLabel="Reject additional cookies"
        hideLabel="Hide cookie message"
    >
        <p>We'd like to use analytics cookies to improve this service.</p>
        {#snippet accepted()}<p>You've accepted additional cookies.</p>{/snippet}
        {#snippet rejected()}<p>You've rejected additional cookies.</p>{/snippet}
    </CookieBanner>
</Story>
