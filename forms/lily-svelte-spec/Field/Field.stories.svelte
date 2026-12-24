<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import Field from "./Field.svelte";

    const { Story } = defineMeta({
        title: "Headless/Field",
        component: Field,
    });
</script>

<script lang="ts">
    const hintId = $props.id();
    let selected = $state(false);
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas }) => {
        const input = canvas.getByRole("textbox", { name: "Name" });
        await expect(input).toHaveAccessibleDescription("Enter your full name");
    }}
>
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
</Story>

<Story
    name="Group with validation"
    asChild
    play={async ({ canvas, userEvent }) => {
        const group = canvas.getByRole("group", { name: "Updates" });
        await expect(group).toHaveAccessibleDescription(
            "Choose a channel. Select at least one option. You can change this later.",
        );
        await userEvent.click(canvas.getByRole("checkbox", { name: "Email" }));
        await expect(group).toHaveAccessibleDescription(
            "Choose a channel. You can change this later.",
        );
    }}
>
    <div>
        <p id={hintId}>You can change this later.</p>
        <Field
            as="fieldset"
            label="Updates"
            description="Choose a channel."
            error={selected ? undefined : "Select at least one option."}
            aria-describedby={hintId}
        >
            <label
                ><input
                    type="checkbox"
                    bind:checked={selected}
                /> Email</label
            >
        </Field>
    </div>
</Story>
