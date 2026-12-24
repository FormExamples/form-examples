<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import Listbox from "./Listbox.svelte";

    const { Story } = defineMeta({
        title: "Headless/Listbox",
        component: Listbox,
    });
</script>

<script lang="ts">
    let revised = $state(false);
    let activeIndex = $state(0);
    let selected = $state("");
    const uid = $props.id();
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const [first, last] = canvas.getAllByRole("option");
        await expect(first).toHaveAttribute("tabindex", "0");
        first.focus();
        await userEvent.keyboard("{ArrowUp}");
        await expect(first).toHaveFocus();
        await userEvent.keyboard("{ArrowDown}");
        await expect(last).toHaveFocus();
        await expect(first).toHaveAttribute("tabindex", "-1");
        await expect(last).toHaveAttribute("tabindex", "0");
        await userEvent.keyboard("{ArrowDown}");
        await expect(first).toHaveFocus();
    }}
>
    <Listbox
        label="Fruit"
        onkeydown={(event) => {
            if (event.key === "ArrowUp") event.preventDefault();
        }}
    >
        <div
            role="option"
            tabindex="-1"
            aria-selected="true"
        >
            Apple
        </div>
        <div
            role="option"
            tabindex="-1"
            hidden
            aria-selected="false"
        >
            Banana
        </div>
        <div
            role="option"
            tabindex="-1"
            aria-selected="false"
        >
            Cherry
        </div>
    </Listbox>
</Story>

<Story
    name="Updated options"
    asChild
    play={async ({ canvas, userEvent }) => {
        const list = canvas.getByRole("listbox");
        list.focus();
        await userEvent.keyboard("c");
        const cherry = canvas.getByRole("option", { name: "Cherry" });
        await expect(list).toHaveAttribute("aria-activedescendant", cherry.id);
        await userEvent.click(canvas.getByRole("button", { name: "Update choices" }));
        const plum = canvas.getByRole("option", { name: "Plum" });
        await waitFor(() => expect(list).toHaveAttribute("aria-activedescendant", plum.id));
        list.focus();
        await userEvent.keyboard("{Home}");
        await expect(list).toHaveAttribute(
            "aria-activedescendant",
            canvas.getByRole("option", { name: "Apple" }).id,
        );
        await userEvent.keyboard("{End}{Enter}");
        await expect(canvas.getByRole("status")).toHaveTextContent("Plum");
        await expect(list).toHaveFocus();
    }}
>
    <Listbox
        label="Fruit"
        navigation="active-descendant"
        bind:activeIndex
        typeahead
        tabindex={0}
        onActivate={(index) => (selected = index === 0 ? "Apple" : revised ? "Plum" : "Cherry")}
    >
        <div
            role="option"
            id={`${uid}-apple`}
            aria-selected={selected === "Apple"}
        >
            Apple
        </div>
        {#if revised}
            <div
                role="option"
                id={`${uid}-plum`}
                aria-selected={selected === "Plum"}
            >
                Plum
            </div>
        {:else}
            <div
                role="option"
                id={`${uid}-cherry`}
                aria-selected={selected === "Cherry"}
            >
                Cherry
            </div>
        {/if}
    </Listbox>
    <button
        type="button"
        onclick={() => (revised = true)}>Update choices</button
    >
    <p role="status">{selected}</p>
</Story>
