<script lang="ts">
    import NestNav from "./NestNav.svelte";
    import NestList from "../NestList/NestList.svelte";
    import NestListItem from "../NestListItem/NestListItem.svelte";
    import NestButton from "../NestButton/NestButton.svelte";
    import NestBackButton from "../NestBackButton/NestBackButton.svelte";

    let {
        path = $bindable([]),
        levelId,
        value = "electronics",
        preventOpen = false,
        preventBack = false,
        disabled = false,
    }: {
        path?: string[];
        levelId?: string;
        value?: string;
        preventOpen?: boolean;
        preventBack?: boolean;
        disabled?: boolean;
    } = $props();
</script>

<NestNav
    label="Departments"
    bind:path
>
    <NestList>
        <NestListItem><a href="/gift-cards">Gift cards</a></NestListItem>
        <NestListItem {value}>
            <NestButton
                aria-disabled={disabled}
                onclick={(event) => {
                    if (preventOpen) event.preventDefault();
                }}>Electronics</NestButton
            >
            <NestList
                label="Electronics"
                id={levelId}
            >
                <NestListItem
                    ><NestBackButton
                        onclick={(event) => {
                            if (preventBack) event.preventDefault();
                        }}>All departments</NestBackButton
                    ></NestListItem
                >
                <NestListItem><a href="/electronics">All electronics</a></NestListItem>
            </NestList>
        </NestListItem>
    </NestList>
</NestNav>
<output>{path.join("/")}</output>
