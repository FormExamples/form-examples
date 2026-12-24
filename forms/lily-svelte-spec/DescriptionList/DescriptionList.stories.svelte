<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import DescriptionList from "./DescriptionList.svelte";
    import DescriptionListItem from "../DescriptionListItem/DescriptionListItem.svelte";
    const { Story } = defineMeta({ title: "Headless/DescriptionList", component: DescriptionList });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas }) => {
        const term = canvas.getByText("Arrival");
        await expect(term.tagName).toBe("DT");
        await expect(term.nextElementSibling).toHaveTextContent("Friday");
        await expect(term.closest("dl")).toHaveAttribute("aria-label", "Delivery details");
    }}
>
    <DescriptionList aria-label="Delivery details"
        ><DescriptionListItem
            ><dt>Arrival</dt>
            <dd>Friday</dd></DescriptionListItem
        ><DescriptionListItem
            ><dt>Collection point</dt>
            <dd>Station entrance</dd></DescriptionListItem
        ></DescriptionList
    >
</Story>
