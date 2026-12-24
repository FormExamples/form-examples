<script lang="ts">
    // DropdownMenu component
    //
    // A dropdown menu triggered by a button that reveals a list of actions or
    // options. Combines a toggle button with a popover menu.
    // Opening focus depends on the input method and initialFocus.
    // Common use cases include action menus, settings menus, and context-sensitive
    // option lists.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, required. Accessible name for the menu button; also displayed as button text.
    //   open — boolean, default false. Whether the menu is visible; bindable.
    //   trigger — Snippet, optional. The trigger button's content (an icon, an endonym with its own lang); label still names it.
    //   children — Snippet, required. Menu items, each should have role="menuitem" and tabindex="-1".
    //   ...restProps — additional HTML attributes spread onto the outer wrapper <div>.
    //
    // Syntax:
    //   <DropdownMenu label="Options" bind:open>
    //     <li role="menuitem" tabindex="-1">Action</li>
    //   </DropdownMenu>
    //
    // Examples:
    //   <!-- Basic dropdown menu -->
    //   <DropdownMenu label="Options" bind:open>
    //     <li role="menuitem" tabindex="-1">Edit</li>
    //     <li role="menuitem" tabindex="-1">Duplicate</li>
    //     <li role="menuitem" tabindex="-1">Delete</li>
    //   </DropdownMenu>
    //
    //   <!-- With action handler -->
    //   <DropdownMenu label="Actions" bind:open={menuOpen}>
    //     <li role="menuitem" tabindex="-1" onclick={() => handleAction('edit')}>Edit</li>
    //     <li role="menuitem" tabindex="-1" onclick={() => handleAction('delete')}>Delete</li>
    //   </DropdownMenu>
    //
    // Keyboard (opening focus policy, tasks.md P85-T8, APG menu button):
    //   - Enter/Space/ArrowDown on button: opens the menu on its checked item, or its first
    //   - ArrowUp on button: opens the menu on its last item
    //   - A pointer opening focuses the menu itself, so no item shows a focus ring; the arrow keys then move to an item
    //   - ArrowDown: moves focus to the next menu item (wraps to first)
    //   - ArrowUp: moves focus to the previous menu item (wraps to last)
    //   - Home: moves focus to the first menu item
    //   - End: moves focus to the last menu item
    //   - Escape: closes the menu
    //   - Tab / Shift+Tab: closes the menu; focus goes on from the button, after it or before it (APG menu button)
    //
    // Accessibility:
    //   - aria-haspopup="true" on the trigger button indicates it opens a menu
    //   - aria-expanded communicates whether the menu is shown
    //   - aria-label on both button and menu provides accessible names
    //   - role="menu" on the menu container identifies it as a menu widget
    //   - Consumer provides role="menuitem" on each child item
    //
    // Internationalization:
    //   - The label prop accepts any string; consumers provide localized text
    //
    // Claude rules:
    //   - Headless: no CSS, no styles — consumer provides all styling
    //   - Focuses the checked or first item (keyboard), the last (ArrowUp) or the menu (pointer) on open via $effect
    //   - Menu items discovered dynamically via querySelectorAll("[role='menuitem']")
    //   - Arrow navigation wraps around from last to first and vice versa
    //
    // References:
    //   - WAI-ARIA Menu Button Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/menubutton/
    //   - WAI-ARIA menu role: https://www.w3.org/TR/wai-aria-1.2/#menu
    //   - WAI-ARIA menuitem role: https://www.w3.org/TR/wai-aria-1.2/#menuitem

    import type { HTMLAttributes, HTMLButtonAttributes, SvelteHTMLElements } from "svelte/elements";
    import { warnMissingName } from "../dev-warning";
    import { untrack, type Snippet } from "svelte";
    import { choseItem, dismissOutside, returnFocus } from "../Menu/popup";
    import { popoverState, popoverSupported, toggleOpened } from "../Popover/popover.js";
    import { ownItems, popupMenuKeydown } from "../Menu/menu-keys";

    let {
        class: className = "",
        label,
        subjectLabel = undefined,
        menuLabel = undefined,
        open = $bindable(false),
        trigger = undefined,
        initialFocus = "checked",
        triggerAttributes = undefined,
        popupAttributes = undefined,
        children,
        ...restProps
    }: {
        /** Accessible name for the menu button. */
        label: string;
        /**
         * Whose record or what the menu acts on ("Ada Lovelace, blood pressure 3 Nov"), in the consumer's words: a
         * non-interactive first part, .dropdown-menu-subject, that names the menu through aria-labelledby (spec/lessons/zoblocks).
         */
        subjectLabel?: string;
        /**
         * The menu's own name, when it differs from the button's: a trigger that shows the current value ("English")
         * keeps that text in its `label` ("Language: English", WCAG 2.5.3) while the menu is named "Language". Defaults
         * to `label`; `subjectLabel` wins over both (the Roadmaps tracker, tasks.md P87-T16).
         */
        menuLabel?: string;
        /** Whether the menu is open. Bindable. */
        open?: boolean;
        /**
         * The trigger button's content: an icon, a visually hidden label, or an endonym with its own `lang`
         * (tasks.md P85-T8). `label` still names the button.
         */
        trigger?: Snippet;
        /**
         * Where focus goes when Enter, Space or ArrowDown opens the menu: "checked", the checked radio or checkbox item, or
         * else the first; "first", always the first item, for a menu of actions followed by a group of choices (tasks.md
         * P85-T8, the Roadmaps "more" menu).
         */
        initialFocus?: "checked" | "first";
        /**
         * More attributes for the trigger button (.dropdown-menu-trigger): `disabled`, `data-*`, a class, or a style
         * that sets `anchor-name` for CSS anchor positioning. Its class joins the hook; `onclick` and `onkeydown` run
         * after the component's; the ARIA and popover attributes stay the component's (tasks.md P85-T8).
         */
        triggerAttributes?: HTMLButtonAttributes;
        /**
         * More attributes for the popup (.dropdown-menu-popup), such as a style with `position-anchor`. Its class joins
         * the hook; the role, ARIA and popover attributes stay the component's (tasks.md P85-T8).
         */
        popupAttributes?: HTMLAttributes<HTMLDivElement>;
        /** Menu items. */
        children: Snippet;
    } & Omit<
        SvelteHTMLElements["div"],
        | "label"
        | "subjectLabel"
        | "menuLabel"
        | "open"
        | "trigger"
        | "initialFocus"
        | "triggerAttributes"
        | "popupAttributes"
        | "children"
    > = $props();

    $effect(() =>
        warnMissingName(
            "DropdownMenu",
            label,
            restProps["aria-label"],
            restProps["aria-labelledby"],
        ),
    );

    const uid = $props.id();
    const menuId = `dropdown-menu-${uid}`;
    const subjectId = `dropdown-menu-subject-${uid}`;
    let menuRef: HTMLDivElement;

    // Where focus goes when the menu opens (tasks.md P85-T8): "first" is the checked item, or else the first.
    let openFocus: "first" | "last" | "menu" = "first";

    function focusMenu() {
        const items = ownItems(menuRef);
        const checked =
            initialFocus === "checked" &&
            items.find((item) => item.getAttribute("aria-checked") === "true");
        const target =
            openFocus === "menu"
                ? menuRef
                : openFocus === "last"
                  ? items.at(-1)
                  : checked || items[0];
        openFocus = "first";
        (target ?? menuRef).focus();
    }

    // initialFocus only applies when opening. Changing it while navigating
    // should leave the current item focused.
    $effect(() => {
        if (open) untrack(focusMenu);
    });

    let triggerRef: HTMLButtonElement;

    $effect(() => {
        if (open) return dismissOutside(menuRef, () => (open = false), triggerRef);
    });

    // `source` makes the trigger the popup's implicit anchor, as a click through commandfor or popovertarget does, so CSS
    // anchor positioning puts an ArrowDown opening under the button too, not at the top left (tasks.md P85-T8, the
    // Roadmaps language menu). A browser without the option ignores it.
    function openMenu() {
        if (popoverSupported(menuRef)) menuRef.showPopover({ source: triggerRef });
        else open = true;
    }

    function onTriggerKeydown(event: KeyboardEvent) {
        if (
            event.defaultPrevented ||
            event.isComposing ||
            event.keyCode === 229 ||
            event.altKey ||
            event.ctrlKey ||
            event.metaKey ||
            triggerRef.matches(':disabled, [aria-disabled="true"]')
        )
            return;
        if (event.key === "Enter" || event.key === " ") openFocus = "first";
        else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            openFocus = event.key === "ArrowDown" ? "first" : "last";
            if (!open) openMenu();
            else focusMenu();
        }
    }

    // With the Popover API the trigger's command="toggle-popover" opens and closes the menu and the toggle event
    // writes `open` back; without it, the click toggles `open` and popoverState sets `hidden`.
    function toggleMenu(event: MouseEvent) {
        // A click from a pointer has a detail of 1 or more; Enter and Space give 0 (tasks.md P85-T8).
        if (event.defaultPrevented) return;
        if (triggerRef.matches(':disabled, [aria-disabled="true"]')) {
            // The native command also needs to be cancelled.
            event.preventDefault();
            return;
        }
        openFocus = event.detail > 0 ? "menu" : "first";
        if (!popoverSupported(menuRef)) open = !open;
    }

    // Closing puts focus back on the trigger while it is still in the menu (APG menu button). The browser's own return
    // goes to whatever had focus before the menu opened, and in WebKit, which never focuses a clicked button, that is
    // nothing: focus stayed on the closed menu (tasks.md P96-T26). Focus an item's action moved elsewhere stays there.
    function close() {
        returnFocus(menuRef, triggerRef);
        if (!open && popoverSupported(menuRef)) menuRef.hidePopover();
        open = false;
    }

    // A chosen item closes the menu, by pointer or key (tasks.md P75-T2a).
    function onMenuClick(event: MouseEvent & { currentTarget: HTMLDivElement }) {
        popupAttributes?.onclick?.(event);
        if (choseItem(event, menuRef)) close();
    }

    // Tab closes the menu and goes on from the button (APG menu button): focus returns to the trigger first, then the
    // browser's own Tab moves it, so it lands after the button, or before it with Shift, and never on the page's first
    // control (the Roadmaps tracker, tasks.md P87-T16).
    function leave() {
        triggerRef.focus();
        if (popoverSupported(menuRef)) menuRef.hidePopover();
        else open = false;
    }

    function onMenuKeydown(event: KeyboardEvent & { currentTarget: HTMLDivElement }) {
        popupAttributes?.onkeydown?.(event);
        // Key events can precede the native popover's asynchronous toggle event.
        if (!menuRef.hidden) popupMenuKeydown(event, menuRef, close, leave);
    }
</script>

<!-- DropdownMenu.svelte -->
<div
    class={["dropdown-menu", className]}
    {...restProps}
>
    <button
        {...triggerAttributes}
        bind:this={triggerRef}
        type="button"
        class={["dropdown-menu-trigger", triggerAttributes?.class]}
        aria-haspopup="true"
        aria-expanded={open}
        aria-label={label}
        aria-controls={menuId}
        command="toggle-popover"
        commandfor={menuId}
        popovertarget={menuId}
        onclick={(event) => {
            triggerAttributes?.onclick?.(event);
            toggleMenu(event);
        }}
        onkeydown={(event) => {
            triggerAttributes?.onkeydown?.(event);
            onTriggerKeydown(event);
        }}
    >
        {#if trigger}{@render trigger()}{:else}{label}{/if}
    </button>
    <!-- popover="auto": top layer, light dismiss and Escape from the browser; the arrow-key focus movement over the
         menu items has no native equivalent and stays here. -->
    <!-- tabindex="-1": a pointer opening focuses the menu itself, not a tab stop (tasks.md P85-T8). -->
    <div
        {...popupAttributes}
        id={menuId}
        class={["dropdown-menu-popup", popupAttributes?.class]}
        role="menu"
        tabindex="-1"
        aria-label={subjectLabel ? undefined : (menuLabel ?? label)}
        aria-labelledby={subjectLabel ? subjectId : undefined}
        popover="auto"
        bind:this={menuRef}
        use:popoverState={open}
        ontoggle={(event) => {
            open = toggleOpened(event);
            popupAttributes?.ontoggle?.(event);
        }}
        onkeydown={onMenuKeydown}
        onclick={onMenuClick}
    >
        {#if subjectLabel}<div
                class="dropdown-menu-subject"
                id={subjectId}
                role="none"
            >
                {subjectLabel}
            </div>{/if}
        {@render children?.()}
    </div>
</div>
