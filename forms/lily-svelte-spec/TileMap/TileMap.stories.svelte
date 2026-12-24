<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import TileMap from "./TileMap.svelte";

    const { Story } = defineMeta({
        title: "Headless/TileMap",
        component: TileMap,
    });
</script>

<script lang="ts">
    let current = $state("");
    function choose(event: Event) {
        current = (event.target as HTMLElement).textContent ?? "";
    }
    function listen(node: HTMLDivElement) {
        node.addEventListener("tile-activate", choose);
        return { destroy: () => node.removeEventListener("tile-activate", choose) };
    }
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const first = canvas.getByRole("button", { name: "North, 12" });
        const last = canvas.getByRole("button", { name: "South, 7" });
        first.focus();
        await userEvent.keyboard("{ArrowRight}");
        await expect(last).toHaveFocus();
        await userEvent.keyboard("{Enter}");
        await expect(canvas.getByRole("status")).toHaveTextContent("South, 7");
        await userEvent.keyboard("{ArrowLeft}[Space]");
        await expect(canvas.getByRole("status")).toHaveTextContent("North, 12");
        await userEvent.keyboard("{Escape}");
        await expect(first).not.toHaveFocus();
    }}
>
    <TileMap
        label="Libraries by region"
        onkeydown={(event) => {
            if (event.key === "Escape") current = "";
        }}
    >
        <div use:listen>
            <button
                type="button"
                data-tile
                onclick={choose}>North, 12</button
            >
            <button
                type="button"
                data-tile
                aria-disabled="true">Central, unavailable</button
            >
            <button
                type="button"
                data-tile
                onclick={choose}>South, 7</button
            >
        </div>
    </TileMap>
    <p role="status">{current}</p>
</Story>
