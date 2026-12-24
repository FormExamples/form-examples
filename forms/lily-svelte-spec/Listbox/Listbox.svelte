<script lang="ts">
    // Listbox component
    //
    // A headless listbox that presents a list of selectable options using the ARIA
    // listbox role with full keyboard navigation. Two navigation models, chosen via
    // `navigation`:
    //
    //   "roving-focus" (default, unchanged since this component's introduction) —
    //   real DOM focus moves between child `[role="option"]` elements; arrows wrap
    //   at the ends; no typeahead, paging, or activation callback.
    //
    //   "active-descendant" (added for consumers needing the full WAI-ARIA APG
    //   listbox keyboard contract, e.g. an icon-button-triggered picker) — the
    //   listbox root itself holds real focus and tracks a virtual cursor via
    //   `aria-activedescendant`, mirroring `activeIndex` (bindable) so the
    //   consumer's own each-block can render `data-active`/`aria-selected` on the
    //   option at that index. Adds `clamp` (vs. wrap), typeahead, PageUp/PageDown
    //   paging, and `onActivate`/`onEscape`/`onTabOut` callbacks so the consumer
    //   decides what "select" / "cancel" / "leave" actually do.
    //
    // Used when users need to select one or more items from a visible list, such
    // as settings panels, filter selections, or multi-select interfaces.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, required. Accessible name applied via aria-label.
    //   children — Snippet, required. Option elements (should have role="option" and tabindex="-1").
    //   navigation — "roving-focus" | "active-descendant", default "roving-focus".
    //   ref — HTMLElement | undefined, bindable. The rendered root, for a consumer
    //     that needs to call .focus() on it (active-descendant mode only).
    //   activeIndex — number, bindable, default -1. The virtual cursor position
    //     (active-descendant mode only); -1 means no option is active.
    //   clamp — boolean, default false. Arrow keys clamp at the ends instead of
    //     wrapping (active-descendant mode only; roving-focus always wraps).
    //   typeahead — boolean, default false. Printable characters move the cursor
    //     to the next option whose text starts with the typed buffer, cycling on a
    //     repeated character (active-descendant mode only).
    //   pageSize — number, default 10. PageUp/PageDown move the cursor by this
    //     many options, clamped (active-descendant mode only).
    //   onActivate — (index: number) => void, optional. Enter/Space on the active
    //     option (active-descendant mode only).
    //   onEscape — () => void, optional. Escape pressed (active-descendant mode only).
    //   onTabOut — (event: KeyboardEvent) => void, optional. Tab pressed, called
    //     BEFORE the browser processes the key (not prevented) so the consumer can
    //     move focus first — e.g. to the trigger button — before Tab's default
    //     action computes the next stop from wherever focus ends up (active-descendant mode only).
    //   ...restProps — additional HTML attributes spread onto the <div>.
    //
    // Syntax:
    //   <Listbox label="Fruits">
    //     <div role="option" tabindex="-1">Apple</div>
    //   </Listbox>
    //
    // Examples:
    //   <!-- Basic listbox with static options (roving-focus, unchanged default) -->
    //   <Listbox label="Fruits">
    //     <div role="option" tabindex="-1">Apple</div>
    //     <div role="option" tabindex="-1">Banana</div>
    //   </Listbox>
    //
    //   <!-- active-descendant mode: consumer owns rendering each option's
    //        id/aria-selected/data-active from the bound activeIndex -->
    //   <Listbox
    //     label="Fruits"
    //     navigation="active-descendant"
    //     clamp
    //     bind:activeIndex
    //     onActivate={(i) => choose(fruits[i])}
    //   >
    //     {#each fruits as fruit, i}
    //       <div role="option" id={`fruit-${i}`} aria-selected={i === activeIndex}
    //         data-active={i === activeIndex ? "" : undefined}>{fruit}</div>
    //     {/each}
    //   </Listbox>
    //
    // Keyboard:
    //   roving-focus: ArrowDown/ArrowUp move focus and wrap; Home/End jump.
    //   active-descendant: ArrowDown/ArrowUp move the cursor (wrap unless `clamp`);
    //     Home/End jump; PageUp/PageDown move by `pageSize` (clamped); typeahead
    //     when `typeahead` is set; Enter/Space calls `onActivate`; Escape calls
    //     `onEscape`; Tab calls `onTabOut` without being prevented.
    //
    // Accessibility:
    //   - role="listbox" identifies the container as a listbox widget
    //   - aria-label provides an accessible name describing the listbox purpose
    //   - roving-focus: child elements should use role="option" and optionally aria-selected
    //   - active-descendant: the root carries aria-activedescendant and tabindex="-1";
    //     the consumer's option elements carry the matching id
    //
    // Internationalization:
    //   - The label prop accepts any translated string
    //   - All option content comes through the children snippet
    //   - No hardcoded user-facing strings
    //
    // Claude rules:
    //   - Headless: no CSS, no styles — consumer provides all styling
    //   - roving-focus (default): arrow keys wrap around at boundaries, consumer
    //     handles selection state externally — unchanged from this component's
    //     original behaviour, so existing consumers of the default mode see no
    //     difference.
    //   - active-descendant: opt-in via `navigation="active-descendant"`; every
    //     new prop is inert unless that mode is selected.
    //
    // References:
    //   - WAI-ARIA Listbox Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/listbox/

    import type { HTMLAttributes } from "svelte/elements";
    import { warnMissingName } from "../dev-warning";
    import type { Snippet } from "svelte";
    import { optionTabStop } from "./option-tab-stop";
    import { initialListboxState, listboxKeydown } from "./listbox-machine";

    let {
        class: className = "",
        baseClass = "listbox",
        as = "div",
        label,
        children,
        navigation = "roving-focus",
        ref = $bindable<HTMLElement | undefined>(undefined),
        activeIndex = $bindable(-1),
        clamp = false,
        typeahead = false,
        pageSize = 10,
        onActivate,
        onEscape,
        onTabOut,
        ...restProps
    }: {
        /** Base class token, replacing "listbox" outright (not appended). */
        baseClass?: string;
        /** Root element tag. Default "div" (unchanged). A consumer whose spec
         * requires e.g. a `<ul>` root sets `as="ul"`. */
        as?: string;
        /** Accessible label. */
        label: string;
        /** Option elements. */
        children: Snippet;
        /** Navigation/focus model. Default "roving-focus" (unchanged legacy behaviour). */
        navigation?: "roving-focus" | "active-descendant";
        /** The rendered root element. Bindable. */
        ref?: HTMLElement;
        /** Virtual cursor position (active-descendant mode). Bindable, -1 = none. */
        activeIndex?: number;
        /** Arrow keys clamp instead of wrap (active-descendant mode). */
        clamp?: boolean;
        /** Printable-character typeahead (active-descendant mode). */
        typeahead?: boolean;
        /** PageUp/PageDown step size (active-descendant mode). */
        pageSize?: number;
        /** Enter/Space on the active option (active-descendant mode). */
        onActivate?: (index: number) => void;
        /** Escape pressed (active-descendant mode). */
        onEscape?: () => void;
        /** Tab pressed, called before the key is processed (active-descendant mode). */
        onTabOut?: (event: KeyboardEvent) => void;
    } & Omit<
        HTMLAttributes<HTMLElement>,
        | "baseClass"
        | "as"
        | "label"
        | "children"
        | "navigation"
        | "ref"
        | "activeIndex"
        | "clamp"
        | "typeahead"
        | "pageSize"
        | "onActivate"
        | "onEscape"
        | "onTabOut"
    > = $props();

    $effect(() =>
        warnMissingName("Listbox", label, restProps["aria-label"], restProps["aria-labelledby"]),
    );

    // A new props spread can reset an unbound ref prop. Keep the mounted
    // element independently so keyboard navigation keeps its event target.
    let element = $state<HTMLElement>();
    let tabStop: ReturnType<typeof optionTabStop> | undefined;

    // Keep the consumer's indexes across groups. A hidden option still has
    // an index, even though the keyboard must move past it.
    function readOptions(root: HTMLElement, readLabels: boolean) {
        const items: HTMLElement[] = [];
        const indexes: number[] = [];
        const positions = new Map<number, number>();
        const focusPositions = new Map<Element, number>();
        const all = tabStop ? new Set<HTMLElement>() : undefined;
        let index = 0;
        for (const option of root.querySelectorAll<HTMLElement>('[role="option"]')) {
            if (option.closest('[role="listbox"]') !== root) continue;
            all?.add(option);
            const original = index++;
            // A picker may mount this list inside a hidden popup. Only
            // visibility changes within the list affect its option indexes.
            const hidden = option.closest('[hidden],[inert],[aria-hidden="true"]');
            if (hidden && hidden !== root && root.contains(hidden)) continue;
            if (tabStop && option.matches(":disabled")) continue;
            focusPositions.set(option, items.length);
            positions.set(original, items.length);
            indexes.push(original);
            items.push(option);
        }
        if (all) tabStop?.sync(all, items, focusPositions);
        // The machine only needs the option count outside typeahead.
        const labels = readLabels
            ? items.map((item) =>
                  (item.getAttribute("aria-label") || item.textContent || "").trim(),
              )
            : new Array<string>(items.length);
        return { items, indexes, positions, focusPositions, labels };
    }

    let options = $state.raw<ReturnType<typeof readOptions>>();
    let observer: MutationObserver | undefined;
    let typeaheadState = initialListboxState().typeahead;

    $effect(() => {
        const root = element;
        const readLabels = navigation === "active-descendant" && typeahead;
        typeaheadState = initialListboxState().typeahead;
        if (!root) return;
        if (navigation === "roving-focus") tabStop = optionTabStop(root);
        const refresh = () => {
            options = readOptions(root, readLabels);
        };
        refresh();
        const Observer = root.ownerDocument.defaultView?.MutationObserver;
        observer = Observer
            ? new Observer((records) => {
                  if (!tabStop || records.some(tabStop.changed)) refresh();
              })
            : undefined;
        observer?.observe(root, {
            subtree: true,
            childList: true,
            characterData: readLabels,
            attributes: true,
            attributeFilter: [
                "id",
                "role",
                "hidden",
                "inert",
                "aria-hidden",
                ...(readLabels ? ["aria-label"] : []),
                ...(tabStop ? ["disabled", "aria-selected", "tabindex"] : []),
            ],
        });
        return () => {
            observer?.disconnect();
            observer = undefined;
            tabStop?.destroy();
            tabStop = undefined;
        };
    });

    function onkeydown(event: KeyboardEvent & { currentTarget: HTMLElement }) {
        const root = event.currentTarget;
        restProps.onkeydown?.(event);
        if (event.defaultPrevented || event.isComposing || event.keyCode === 229) return;
        if (event.altKey || event.metaKey || event.ctrlKey) return;
        const target = event.target as Element;
        if (
            target.closest('[role="listbox"]') !== root ||
            target.closest('input,textarea,select,[contenteditable]:not([contenteditable="false"])')
        )
            return;

        // DOM edits and key presses can occur in the same task, before the
        // observer callback. Never activate an option that just disappeared.
        const records = observer?.takeRecords();
        if (!options || !records || (tabStop ? records.some(tabStop.changed) : records.length)) {
            options = readOptions(root, navigation === "active-descendant" && typeahead);
        }
        const { items, indexes, positions, focusPositions, labels } = options;
        let active = positions.get(activeIndex) ?? -1;
        // If the current option was just hidden, continue from that gap.
        if (
            active < 0 &&
            activeIndex >= 0 &&
            (event.key === "ArrowDown" || event.key === "ArrowUp")
        ) {
            const after = indexes.findIndex((index) => index > activeIndex);
            const gap = after < 0 ? indexes.length : after;
            active = event.key === "ArrowDown" ? gap - 1 : gap;
        }
        const focused = (root.getRootNode() as Document | ShadowRoot).activeElement;
        const t = listboxKeydown(
            { activeIndex: active, typeahead: typeaheadState },
            event,
            {
                labels,
                focusedIndex: focused ? (focusPositions.get(focused) ?? -1) : -1,
                now: Date.now(),
            },
            { navigation, clamp, typeahead, pageSize },
        );
        typeaheadState = t.state.typeahead;
        if (t.preventDefault) event.preventDefault();
        if (t.focus !== undefined) items[t.focus].focus();
        if (t.setActiveIndex !== undefined) activeIndex = indexes[t.setActiveIndex] ?? -1;
        if (t.activate !== undefined) {
            const item = items[t.activate];
            if (!item.matches(':disabled,[aria-disabled="true"]'))
                onActivate?.(indexes[t.activate]);
        }
        if (t.escape) onEscape?.();
        if (t.tabOut) onTabOut?.(event);
    }

    const activeId = $derived.by(() => {
        if (navigation !== "active-descendant" || !options) return undefined;
        const position = options.positions.get(activeIndex);
        return position === undefined ? undefined : options.items[position].id || undefined;
    });
</script>

<!-- Listbox.svelte -->
<svelte:element
    this={as}
    class={[baseClass, className]}
    role="listbox"
    aria-label={label}
    tabindex={navigation === "active-descendant" ? -1 : undefined}
    aria-activedescendant={activeId}
    bind:this={
        () => element,
        (node: HTMLElement | null) => {
            element = node ?? undefined;
            ref = element;
        }
    }
    {...restProps}
    {onkeydown}
>
    {@render children?.()}
</svelte:element>
