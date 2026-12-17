<script lang="ts">
    import RailLink from "../RailLink/RailLink.svelte";
    import RailNav from "./RailNav.svelte";

    let { expanded = true, collapsible = true }: { expanded?: boolean; collapsible?: boolean } =
        $props();
</script>

<RailNav
    label="Main"
    expandLabel="Expand navigation"
    collapseLabel="Collapse navigation"
    bind:expanded
    {collapsible}
>
    <ul>
        <li>
            <RailLink
                href="/roadmaps"
                label="Roadmaps"
                initials="Ro"
                current
            />
        </li>
        <li>
            <RailLink
                href="/reports"
                label="Reports"
                initials="Re"
            />
        </li>
    </ul>
</RailNav>
<button
    type="button"
    onclick={() => (expanded = true)}>Search</button
>
