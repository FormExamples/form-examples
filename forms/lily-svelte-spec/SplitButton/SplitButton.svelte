<script lang="ts">
    // SplitButton component
    //
    // A headless button with a primary action and a dropdown for related actions.
    // Renders a `<div role="group">` containing two native `<button>` elements
    // (primary action and menu trigger) and a menu container hidden via the
    // `hidden` attribute when `menuOpen` is false. The menu content goes in the
    // `children` snippet.
    //
    // Props:
    //   class — string, optional. CSS class appended to the base class.
    //   label — string, REQUIRED. aria-label for the group.
    //   primaryLabel — string, REQUIRED. Primary action button label.
    //   menuLabel — string, REQUIRED. Accessible label for the menu trigger.
    //   menuOpen — boolean, default false. Whether the menu is open.
    //   disabled — boolean, default false. Disables both buttons.
    //   onprimaryclick — (event: MouseEvent) => void, optional. Primary handler.
    //   onmenutoggle — (event: MouseEvent) => void, optional. Menu toggle handler.
    //   children — Snippet, required. The menu content (typically a Menu component).
    //   ...restProps — additional HTML attributes spread onto the <div>.
    //
    // Syntax:
    //   <SplitButton label="Save options" primaryLabel="Save" menuLabel="More save options"
    //     menuOpen={open} onprimaryclick={save} onmenutoggle={toggle}>
    //     <Menu>…</Menu>
    //   </SplitButton>
    //
    // Examples:
    //   <SplitButton label="Export" primaryLabel="Export PDF" menuLabel="More export options"
    //     menuOpen={isOpen} onprimaryclick={exportPdf} onmenutoggle={() => isOpen = !isOpen}>
    //     <ul role="menu">…</ul>
    //   </SplitButton>
    //
    // Keyboard:
    //   - Tab: Focus moves between primary and trigger
    //   - Enter / Space: Activates focused button
    //   - Escape: Consumer should close the menu
    //   - Choosing a role="menuitem" (click, or Enter / Space through the menu) closes the menu and focuses the trigger
    //
    // Accessibility:
    //   - role="group" with aria-label
    //   - aria-haspopup="menu" and aria-expanded on the trigger button
    //   - Menu container hidden when closed
    //
    // Internationalization:
    //   - All button labels come through props
    //
    // Claude rules:
    //   - Headless: no styles, no chevron glyph
    //   - Consumer manages menuOpen state
    //
    // References:
    //   - WAI-ARIA Menu Button: https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/

    import type { SvelteHTMLElements } from "svelte/elements";
    import { warnMissingName } from "../dev-warning";
    import type { Snippet } from "svelte";
    import { popoverState, popoverSupported, toggleOpened } from "../Popover/popover.js";

    let {
        class: className = "",
        label,
        primaryLabel,
        menuLabel,
        menuOpen = $bindable(false),
        disabled = false,
        onprimaryclick = undefined,
        onmenutoggle = undefined,
        children,
        ...restProps
    }: {
        /** Accessible label for the group (required) */
        label: string;
        /** Primary action button label (required) */
        primaryLabel: string;
        /** Accessible label for the menu trigger (required) */
        menuLabel: string;
        /** Whether the dropdown menu is open. Bindable: the browser opens and light-dismisses it. */
        menuOpen?: boolean;
        /** Whether both buttons are disabled */
        disabled?: boolean;
        /** Primary action handler */
        onprimaryclick?: (event: MouseEvent) => void;
        /** Menu toggle handler; call preventDefault() to keep the menu as it is */
        onmenutoggle?: (event: MouseEvent) => void;
        /** The menu content */
        children: Snippet;
    } & Omit<
        SvelteHTMLElements["div"],
        | "label"
        | "primaryLabel"
        | "menuLabel"
        | "menuOpen"
        | "disabled"
        | "onprimaryclick"
        | "onmenutoggle"
        | "children"
    > = $props();

    $effect(() =>
        warnMissingName(
            "SplitButton",
            label,
            restProps["aria-label"],
            restProps["aria-labelledby"],
        ),
    );

    const uid = $props.id();
    const menuId = `split-button-menu-${uid}`;
    let menu: HTMLDivElement | undefined = $state();
    let trigger: HTMLButtonElement | undefined = $state();

    // A chosen item closes the menu and focus goes back to the trigger (tasks.md P75-T2b, the APG menu button). Enter
    // and Space click the item through the consumer's menu. A submenu's parent (aria-controls) and a disabled item
    // leave it open. WebKit does not hand focus back when script hides a popover, so it is moved here.
    function onMenuClick(event: MouseEvent) {
        const item = (event.target as Element).closest("[role='menuitem']");
        if (
            !item ||
            item.getAttribute("aria-disabled") === "true" ||
            item.hasAttribute("aria-controls")
        )
            return;
        const hadFocus = (menu as HTMLDivElement).contains(document.activeElement);
        menuOpen = false;
        if (hadFocus) (trigger as HTMLButtonElement).focus();
    }

    // With the Popover API the trigger's command="toggle-popover" opens and closes the menu and the toggle event
    // writes `menuOpen` back; without it, the click toggles `menuOpen` and popoverState sets `hidden`.
    function toggle(event: MouseEvent) {
        onmenutoggle?.(event);
        if (event.defaultPrevented) return;
        if (menu && !popoverSupported(menu)) menuOpen = !menuOpen;
    }
</script>

<!-- SplitButton.svelte -->
<div
    class={["split-button", className]}
    role="group"
    aria-label={label}
    {...restProps}
>
    <button
        class="split-button-primary"
        type="button"
        {disabled}
        onclick={onprimaryclick}
    >
        {primaryLabel}
    </button>
    <button
        bind:this={trigger}
        class="split-button-menu-trigger"
        type="button"
        {disabled}
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        aria-label={menuLabel}
        aria-controls={menuId}
        command="toggle-popover"
        commandfor={menuId}
        popovertarget={menuId}
        onclick={toggle}
    ></button>
    <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions (a delegated listener: the items are the consumer's menu, whose keys click them) -->
    <div
        bind:this={menu}
        class="split-button-menu"
        id={menuId}
        popover="auto"
        use:popoverState={menuOpen}
        ontoggle={(event) => (menuOpen = toggleOpened(event))}
        onclick={onMenuClick}
    >
        {@render children?.()}
    </div>
</div>
