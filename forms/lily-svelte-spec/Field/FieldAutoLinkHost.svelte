<script lang="ts">
    // Test host: controls that take only the id from Field, which links the description and error itself (P96-T46).
    import Field from "./Field.svelte";
    import Combobox from "../Combobox/Combobox.svelte";
    let {
        description = undefined,
        error = undefined,
        control = "input",
    }: {
        description?: string;
        error?: string;
        control?: "input" | "combobox";
    } = $props();
</script>

<Field
    label="Medicine"
    {description}
    {error}
>
    {#snippet children({ id })}
        {#if control === "combobox"}
            <Combobox inputId={id}>
                <div
                    role="option"
                    aria-selected="false"
                >
                    Amoxicillin
                </div>
            </Combobox>
        {:else}
            <input
                {id}
                aria-describedby="counter"
            />
        {/if}
    {/snippet}
</Field>
<p id="counter">0 of 20 characters</p>
