<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import HoverCard from "./HoverCard.svelte";
    const { Story } = defineMeta({ title: "Headless/HoverCard", component: HoverCard });
</script>

<script lang="ts">
    const id = $props.id();
    let open = $state(false);
    let focused = false;
    let hovered = false;
    $effect(() => {
        if (!open) return;
        function dismiss(event: KeyboardEvent) {
            if (event.key === "Escape" && !event.defaultPrevented) {
                event.preventDefault();
                open = false;
            }
        }
        document.addEventListener("keydown", dismiss);
        return () => document.removeEventListener("keydown", dismiss);
    });
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const person = canvas.getByRole("link", { name: "Lee" });
        person.focus();
        await waitFor(() =>
            expect(canvas.getByRole("tooltip")).toHaveTextContent("Project editor"),
        );
        await expect(person).toHaveAccessibleDescription("Project editor");
        await userEvent.keyboard("{Escape}");
        await expect(person).toHaveFocus();
        await expect(canvas.queryByRole("tooltip")).toBeNull();
        await userEvent.hover(person);
        await waitFor(() => expect(canvas.getByRole("tooltip")).toBeVisible());
        await userEvent.unhover(person);
        person.blur();
        await waitFor(() => expect(canvas.queryByRole("tooltip")).toBeNull());
    }}
>
    <div
        role="presentation"
        onpointerenter={(event) => {
            if (event.pointerType !== "touch") {
                hovered = true;
                open = true;
            }
        }}
        onpointerleave={() => {
            hovered = false;
            if (!focused) open = false;
        }}
    >
        <a
            href="/people/lee"
            aria-describedby={id}
            onfocus={() => {
                focused = true;
                open = true;
            }}
            onblur={() => {
                focused = false;
                if (!hovered) open = false;
            }}>Lee</a
        >
        <HoverCard
            {id}
            bind:open
            label="Project editor">Project editor</HoverCard
        >
    </div>
</Story>
