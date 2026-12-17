<script
    module
    lang="ts"
>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import Field from "./Field.svelte";

    const { Story } = defineMeta({
        title: "Headless/Field",
        component: Field,
    });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    args={{ label: "Name", description: "Enter your full name" }}
>
    {#snippet children()}
        <Field
            label="Name"
            description="Enter your full name"
        >
            {#snippet children(f)}
                <input
                    id={f.id}
                    aria-describedby={f.describedBy}
                    aria-invalid={f.invalid || undefined}
                />
            {/snippet}
        </Field>
    {/snippet}
</Story>
