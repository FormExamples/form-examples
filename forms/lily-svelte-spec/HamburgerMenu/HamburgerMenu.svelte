<script lang="ts">
    // HamburgerMenu component
    //
    // A hamburger menu toggle button that reveals or hides a navigation panel. Commonly
    // used on mobile layouts and compact interfaces to conserve screen space by hiding
    // the primary navigation behind a toggle control. Manages ARIA attributes linking the
    // toggle button to the navigation panel via aria-controls and aria-expanded.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, required. No default: the words are yours. Accessible name for the toggle button and navigation region.
    //   open — boolean, default false. Bindable boolean controlling whether the navigation panel is visible.
    //   children — Snippet, required. Navigation content rendered when the menu is open.
    //   ...restProps — additional HTML attributes spread onto the outer div wrapper.
    //
    // Syntax:
    //   <HamburgerMenu label="Main menu" bind:open>{children}</HamburgerMenu>
    //
    // Examples:
    //   <!-- Basic hamburger menu with navigation links -->
    //   <HamburgerMenu label="Main menu" bind:open>
    //     <nav>
    //       <ul>
    //         <li><a href="/">Home</a></li>
    //         <li><a href="/about">About</a></li>
    //       </ul>
    //     </nav>
    //   </HamburgerMenu>
    //
    //   <!-- Hamburger menu with external open state -->
    //   <HamburgerMenu label="Main menu" bind:open={menuOpen}>
    //     <ul>
    //       <li><a href="/dashboard">Dashboard</a></li>
    //       <li><a href="/settings">Settings</a></li>
    //     </ul>
    //   </HamburgerMenu>
    //
    // Keyboard:
    //   - Enter: Toggles the menu open/closed when the button has focus
    //   - Space: Toggles the menu open/closed when the button has focus
    //   - Escape: Close and return focus from the navigation to its button
    //   - Tab: Moves focus to/from the toggle button and into the navigation content when open
    //
    // Accessibility:
    //   - aria-label on the button provides an accessible name for the toggle control
    //   - aria-expanded on the button indicates whether the navigation panel is visible
    //   - aria-controls on the button references the id of the navigation panel
    //   - role="navigation" on the content container identifies it as a navigation landmark
    //   - aria-label on the navigation container provides an accessible name for the landmark
    //
    // Internationalization:
    //   - The label prop supplies the accessible name in your language
    //   - All content comes through the children snippet
    //
    // Claude rules:
    //   - Headless: no CSS, no styles — consumer provides all styling
    //   - Uses $bindable() for two-way binding on the open prop
    //   - Generates a unique menuId for aria-controls/id linking
    //   - Navigation content is fully removed from DOM when closed via {#if open}
    //
    // References:
    //   - WAI-ARIA Disclosure Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/
    //   - WAI-ARIA Navigation Landmark: https://www.w3.org/WAI/ARIA/apd/practices/landmark-regions/

    import { disclosureActivation } from "../Details/disclosure";
    import type { SvelteHTMLElements } from "svelte/elements";
    import type { Snippet } from "svelte";
    import { warnMissingName } from "../dev-warning";

    let {
        class: className = "",
        label,
        open = $bindable(false),
        children,
        ...restProps
    }: {
        label: string;
        open?: boolean;
        children: Snippet;
    } & Omit<SvelteHTMLElements["div"], "label" | "open" | "children"> = $props();

    $effect(() => warnMissingName("HamburgerMenu", label, restProps["aria-labelledby"]));

    const uid = $props.id();
    const menuId = `hamburger-${uid}`;

    let button: HTMLButtonElement;
    let panel = $state<HTMLElement>();
    let restore = false;
    $effect.pre(() => {
        if (!open && panel) {
            const root = panel.getRootNode() as Document | ShadowRoot;
            restore = panel.contains(root.activeElement);
        }
    });
    $effect(() => {
        if (!open && restore) {
            restore = false;
            button.focus();
        }
    });

    function onkeydown(event: KeyboardEvent & { currentTarget: HTMLDivElement }) {
        restProps.onkeydown?.(event);
        if (
            !open ||
            event.key !== "Escape" ||
            event.defaultPrevented ||
            event.isComposing ||
            event.keyCode === 229 ||
            event.repeat
        )
            return;
        event.preventDefault();
        open = false;
    }
</script>

<!-- HamburgerMenu.svelte -->
<div
    class={["hamburger-menu", className]}
    {...restProps}
    {onkeydown}
>
    <button
        bind:this={button}
        type="button"
        aria-label={label}
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        {...disclosureActivation(restProps["aria-disabled"])}
        onclick={(event) => {
            if (!event.defaultPrevented) open = !open;
        }}
    >
        {label}
    </button>
    {#if open}
        <nav
            bind:this={panel}
            id={menuId}
            aria-label={label}
        >
            {@render children?.()}
        </nav>
    {/if}
</div>
