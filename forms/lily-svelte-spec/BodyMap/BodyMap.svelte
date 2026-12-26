<script lang="ts">
    // BodyMap component
    //
    // A headless picker for marking regions of the body, such as wound or pain sites (spec/healthcare-ui item 11,
    // P27-T11). A <fieldset> named by its <legend>, holding the consumer's drawing (an SVG in the default slot; Lily ships
    // no drawing) and a list of real checkboxes, one per region. The drawing is a picture only (aria-hidden): the checkboxes
    // are how a keyboard or screen-reader user chooses, and they submit with the form by themselves. Where script runs, a
    // click on a drawing shape whose data-region names a region toggles its checkbox, and chosen shapes get data-selected.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, required. The question, rendered as the <legend> ("Where is the pain?").
    //   regions — { id: string; label: string }[], required. The regions, in the order the list shows them.
    //   selected — string[], bindable, default []. The chosen region ids.
    //   name — string, optional. The checkboxes' form name; each chosen region submits its id.
    //   children — Snippet, optional. The drawing. Mark each clickable shape with data-region="{id}".
    //   ...restProps — additional HTML attributes spread onto the <fieldset>.
    //
    // Keyboard:
    //   - Tab moves through the checkboxes; Space toggles one (native checkboxes).
    //
    // Accessibility:
    //   - Native checkboxes in a fieldset named by its legend, each named by the region's words. The drawing is
    //     aria-hidden, since its shapes are not focusable; the list is the equivalent.
    import type { SvelteHTMLElements } from "svelte/elements";
    import { untrack, type Snippet } from "svelte";
    import { afterFormReset, formOwner } from "../after-form-reset";
    import {
        clickedRegion,
        markRegions,
        toggleRegion,
        restoreRegions,
    } from "../body-map-selection";
    import { warnMissingName } from "../dev-warning";

    let {
        class: className = "",
        label,
        regions = [],
        selected = $bindable([]),
        name,
        children,
        ...restProps
    }: {
        label: string;
        regions: { id: string; label: string }[];
        selected?: string[];
        name?: string;
        children?: Snippet;
    } & Omit<
        SvelteHTMLElements["fieldset"],
        "label" | "regions" | "selected" | "name" | "children"
    > = $props();

    $effect(() => warnMissingName("BodyMap", label, restProps["aria-labelledby"]));

    let group = $state<HTMLFieldSetElement>(null!);
    let figure: HTMLDivElement | undefined = $state();
    const initialSelection = untrack(() => [...selected]);

    let stopReset: ReturnType<typeof afterFormReset> | undefined;
    // Derived, so a render that leaves the form the same keeps the listener, and a reset still waiting in it (P99-T15).
    const owner = $derived(formOwner(group, restProps.form ?? undefined));
    $effect(() => {
        stopReset = owner
            ? afterFormReset(owner, () => {
                  selected = [...initialSelection];
                  restoreRegions(group, initialSelection);
              })
            : undefined;
        return stopReset;
    });

    function toggle(id: string) {
        if (group.matches(":disabled")) return;
        const reset = stopReset?.takeReset();
        selected = toggleRegion(reset ? initialSelection : selected, id);
        if (reset) restoreRegions(group, selected);
    }

    function onFigureClick(event: MouseEvent) {
        const id = clickedRegion(event, regions);
        if (id) toggle(id);
    }

    $effect(() => {
        if (figure) return markRegions(figure, selected);
    });
</script>

<!-- BodyMap.svelte -->
<fieldset
    bind:this={group}
    class={["body-map", className]}
    {...restProps}
>
    <legend class="body-map-legend">{label}</legend>
    {#if children}
        <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
        <div
            bind:this={figure}
            class="body-map-figure"
            aria-hidden="true"
            onclick={onFigureClick}
        >
            {@render children()}
        </div>
    {/if}
    <ul class="body-map-regions">
        {#each regions as region (region.id)}
            <li>
                <label class="body-map-region"
                    ><input
                        type="checkbox"
                        {name}
                        form={restProps.form}
                        value={region.id}
                        defaultChecked={initialSelection.includes(region.id)}
                        checked={selected.includes(region.id)}
                        onchange={() => toggle(region.id)}
                    />{` ${region.label}`}</label
                >
            </li>
        {/each}
    </ul>
</fieldset>
