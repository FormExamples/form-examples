<script lang="ts">
    // ActionGroup component
    //
    // A group of action buttons that can collapse to an overflow menu when
    // space is constrained. Renders a `<div>` with `role="group"`. When the
    // optional `overflow` snippet is provided, an overflow trigger button and
    // overflow menu container are also rendered.
    //
    // Props:
    //   class — string, optional. CSS class appended to the base class.
    //   label — string, REQUIRED. aria-label for the group.
    //   overflowOpen — boolean, default false. Whether overflow menu is open.
    //   overflowLabel — string, optional. Accessible name for the overflow trigger, defaulting to the group name.
    //   onOverflowToggle — (event: MouseEvent) => void, optional. Trigger click handler.
    //   children — Snippet, optional. Visible action buttons.
    //   overflow — Snippet, optional. Overflow menu content.
    //
    // Syntax:
    //   <ActionGroup label="Toolbar" bind:overflowOpen>
    //       {#snippet overflow()}<Menu>…</Menu>{/snippet}
    //       <button>Cut</button>
    //       <button>Copy</button>
    //   </ActionGroup>
    //
    // Accessibility:
    //   - role="group" with aria-label
    //   - overflow trigger has aria-haspopup="menu" and aria-expanded
    //
    // Internationalization:
    //   - All user-facing text via props
    //
    // References:
    //   - Adobe Spectrum ActionGroup: https://spectrum.adobe.com/page/action-group/

    import type { SvelteHTMLElements } from "svelte/elements";
    import type { Snippet } from "svelte";
    import { ownItems } from "../Menu/menu-keys";
    import { attachToolbar, syncTabStops } from "../widget-keys";
    import { watchTabStops } from "../ToolBar/watch-tab-stops";
    import {
        choseItem,
        currentFocus,
        dismissOnEscape,
        dismissOutside,
        returnFocus,
    } from "../Menu/popup";
    import { popoverState, popoverSupported, toggleOpened } from "../Popover/popover.js";

    let {
        class: className = "",
        label,
        overflowOpen = $bindable(false),
        overflowLabel = undefined,
        onOverflowToggle = undefined,
        children = undefined,
        overflow = undefined,
        ...restProps
    }: {
        class?: string;
        /** Accessible label for the group (REQUIRED) */
        label: string;
        /** Whether the overflow menu is open. Bindable: the browser opens and light-dismisses it. */
        overflowOpen?: boolean;
        /** Accessible label for the overflow trigger button */
        overflowLabel?: string;
        /** Click handler for the overflow trigger; call preventDefault() on the event to keep the menu as it is */
        onOverflowToggle?: (event: MouseEvent) => void;
        /** Visible action buttons */
        children?: Snippet;
        /** Overflow menu content */
        overflow?: Snippet;
    } & Omit<
        SvelteHTMLElements["div"],
        | "class"
        | "label"
        | "overflowOpen"
        | "overflowLabel"
        | "onOverflowToggle"
        | "children"
        | "overflow"
    > = $props();

    const uid = $props.id();
    const menuId = `action-group-overflow-menu-${uid}`;
    let trigger = $state<HTMLButtonElement>();
    let menu: HTMLDivElement | undefined = $state();

    $effect(() => {
        if (overflowOpen && menu)
            return dismissOutside(menu, () => (overflowOpen = false), trigger);
    });

    function onkeydown(event: KeyboardEvent & { currentTarget: HTMLDivElement }) {
        restProps.onkeydown?.(event);
        if (overflowOpen && menu && dismissOnEscape(event, menu, trigger)) overflowOpen = false;
    }

    let focusFirst = false;
    $effect(() => {
        if (!overflowOpen || !menu || !focusFirst) return;
        focusFirst = false;
        // A native toggle can arrive after focus has already moved away.
        if (currentFocus(menu) === trigger) ownItems(menu)[0]?.focus();
    });

    function onclick(event: MouseEvent & { currentTarget: HTMLDivElement }) {
        restProps.onclick?.(event);
        if (overflowOpen && menu && choseItem(event, menu)) {
            returnFocus(menu, trigger);
            overflowOpen = false;
        }
    }

    // With the Popover API the trigger's command="toggle-popover" opens and closes the menu and the toggle event
    // writes `overflowOpen` back; without it, the click toggles `overflowOpen` and popoverState sets `hidden`.
    function toggle(event: MouseEvent) {
        onOverflowToggle?.(event);
        if (event.defaultPrevented) return;
        focusFirst = !overflowOpen && event.detail === 0;
        if (menu && !popoverSupported(menu)) overflowOpen = !overflowOpen;
    }

    let rootEl = $state<HTMLElement>();

    $effect(() => {
        const root = rootEl!;
        // A surrounding toolbar already includes this group's visible buttons.
        // Keep the overflow menu's own keyboard handling independent.
        const owner = root.parentElement?.closest(
            '.tool-bar, .task-bar, .action-bar, .action-group, [popover], [role="menu"], [role="tablist"], [role="radiogroup"]',
        );
        if (owner?.matches('[role="toolbar"], .action-group')) return;
        return watchTabStops(root, () => syncTabStops(root, "toolbar"), attachToolbar(root));
    });
</script>

<!-- ActionGroup.svelte -->
<div
    bind:this={rootEl}
    class={["action-group", className]}
    role="group"
    aria-label={label}
    {...restProps}
    {onkeydown}
    {onclick}
>
    {#if children}
        {@render children()}
    {/if}
    {#if overflow}
        <button
            bind:this={trigger}
            class="action-group-overflow-trigger"
            type="button"
            aria-haspopup="menu"
            aria-expanded={overflowOpen}
            aria-label={overflowLabel?.trim() ? overflowLabel : label}
            aria-controls={menuId}
            command="toggle-popover"
            commandfor={menuId}
            popovertarget={menuId}
            onclick={toggle}>…</button
        >
        <div
            bind:this={menu}
            class="action-group-overflow-menu"
            id={menuId}
            popover="auto"
            use:popoverState={overflowOpen}
            ontoggle={(event) => (overflowOpen = toggleOpened(event))}
        >
            {@render overflow()}
        </div>
    {/if}
</div>
