<script lang="ts">
    // Test host: a control that takes the ids Field passes to its children (P86-T3, P86-T10).
    import Field from "./Field.svelte";
    let {
        label,
        description = undefined,
        error = undefined,
        errorPrefix = undefined,
        errorPosition = undefined,
        describedBy = undefined,
        as = undefined,
    }: {
        label: string;
        description?: string;
        error?: string;
        errorPrefix?: string;
        errorPosition?: "before" | "after";
        describedBy?: string;
        as?: "div" | "fieldset";
    } = $props();
</script>

<Field
    {label}
    {description}
    {error}
    {errorPrefix}
    {errorPosition}
    {describedBy}
    {as}
>
    {#snippet children(f)}
        <input
            id={f.id}
            aria-describedby={f.describedBy}
            aria-invalid={f.invalid || undefined}
        />
    {/snippet}
</Field>
