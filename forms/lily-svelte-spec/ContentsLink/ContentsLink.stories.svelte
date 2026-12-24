<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import ContentsLink from "./ContentsLink.svelte";
    import ContentsList from "../ContentsList/ContentsList.svelte";
    import ContentsListItem from "../ContentsListItem/ContentsListItem.svelte";
    const { Story } = defineMeta({ title: "Headless/ContentsLink", component: ContentsLink });
</script>

<script lang="ts">
    let remaining = $state(1);
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const link = canvas.getByRole("link", { name: "Personal details 1 to do" });
        await expect(link).toHaveAttribute("data-count", "1");
        await userEvent.click(canvas.getByRole("checkbox"));
        await expect(link).toHaveAccessibleName("Personal details Complete");
        await expect(link).toHaveAttribute("data-complete", "");
    }}
>
    <ContentsList>
        <ContentsListItem>
            <ContentsLink
                href="/application/details"
                count={remaining}
                countLabel={remaining ? "1 to do" : "Complete"}>Personal details</ContentsLink
            >
        </ContentsListItem>
    </ContentsList>
    <label
        ><input
            type="checkbox"
            checked={remaining === 0}
            onchange={(event) => (remaining = event.currentTarget.checked ? 0 : 1)}
        /> Details confirmed</label
    >
</Story>
