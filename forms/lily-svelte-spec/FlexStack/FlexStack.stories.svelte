<script
    module
    lang="ts"
>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import FlexStack from "./FlexStack.svelte";

    const { Story } = defineMeta({
        title: "Headless/FlexStack",
        component: FlexStack,
    });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    args={{ direction: "column", gap: "1rem" }}
>
    <span>One</span>
    <span>Two</span>
    <span>Three</span>
</Story>

<!-- No style attribute: the layout is in data-direction, data-gap, data-align and data-justify for the consumer's
     stylesheet, so the stack renders under a Content Security Policy without 'unsafe-inline' styles. Storybook ships
     no such stylesheet; recipes/grid/without-style-attribute.html has the CSS. -->
<Story
    name="Without style attribute"
    args={{ inlineStyle: false, direction: "row", gap: "sm", align: "center" }}
>
    <span>One</span>
    <span>Two</span>
    <span>Three</span>
</Story>

<!-- Recipes for administration screens (recipes/flex-stack/): named spacing choices that a stylesheet maps to the theme's
     --lily-space-* tokens. Storybook ships no such stylesheet, so these show the attributes; the recipes have the CSS. -->
<Story
    name="Tight stack: label, hint and control"
    args={{ inlineStyle: false, direction: "column", gap: "xs" }}
>
    <label for="story-flex-stack-email">Email address</label>
    <p id="story-flex-stack-email-hint">We send the invitation to this address.</p>
    <input
        id="story-flex-stack-email"
        type="email"
        autocomplete="email"
        aria-describedby="story-flex-stack-email-hint"
    />
</Story>

<!-- A cluster of actions: wraps in source order, with no spacer; leave out an action that is not offered. -->
<Story
    name="Cluster of actions"
    args={{ inlineStyle: false, direction: "row", gap: "sm", justify: "end" }}
>
    <button type="button">Cancel</button>
    <button type="button">Save as draft</button>
    <button type="button">Send invitation</button>
</Story>

<Story
    name="Cluster with one action left"
    args={{ inlineStyle: false, direction: "row", gap: "sm", justify: "end" }}
>
    <button type="button">Close</button>
</Story>
