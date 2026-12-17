<script lang="ts">
    import NestNav from "./NestNav.svelte";
    import NestList from "../NestList/NestList.svelte";
    import NestListItem from "../NestListItem/NestListItem.svelte";
    import NestButton from "../NestButton/NestButton.svelte";
    import NestBackButton from "../NestBackButton/NestBackButton.svelte";

    let { path = $bindable([]) }: { path?: string[] } = $props();
</script>

<NestNav
    label="Departments"
    bind:path
>
    <NestList>
        <NestListItem><a href="/gift-cards">Gift cards</a></NestListItem>
        <NestListItem value="electronics">
            <NestButton>Electronics</NestButton>
            <NestList label="Electronics">
                <NestListItem><NestBackButton>All departments</NestBackButton></NestListItem>
                <NestListItem><a href="/electronics">All electronics</a></NestListItem>
            </NestList>
        </NestListItem>
    </NestList>
</NestNav>
<output>{path.join("/")}</output>
