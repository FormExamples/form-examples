<script
    module
    lang="ts"
>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import SummaryList from "./SummaryList.svelte";
    import SummaryListItem from "../SummaryListItem/SummaryListItem.svelte";
    import ScreenReaderSpan from "../ScreenReaderSpan/ScreenReaderSpan.svelte";

    const { Story } = defineMeta({
        title: "Headless/SummaryList",
        component: SummaryList,
    });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    args={{ label: "Summary List" }}
>
    <li>Item 1</li>
    <li>Item 2</li>
</Story>

<!-- Terms and values with an action in its own row (tasks.md P96-T18; recipe summary-list/change-summary). The action is
     the row's third cell and ends with what it changes; a long address keeps its lines. -->
<Story
    name="With row actions"
    tags={["!dev"]}
>
    <SummaryList label="Your invitation">
        <SummaryListItem term="Organisation">Digital Health and Care Wales</SummaryListItem>
        <div class="summary-list-item">
            <dt>Address</dt>
            <dd>
                <address>
                    Tŷ Glan-yr-Afon, 21 Cowbridge Road East<br />Caerdydd / Cardiff<br />CF11 9AD
                </address>
            </dd>
            <dd class="summary-list-item-actions">
                <a href="#address">Change<ScreenReaderSpan>{"\u00a0"}address</ScreenReaderSpan></a>
            </dd>
        </div>
    </SummaryList>
</Story>
