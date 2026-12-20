<script
    lang="ts"
    module
>
    /**
     * Which section is current: the last whose top has passed the activation line
     * (`tops` are each section's top relative to the scroller; `offset` is the line).
     * At the bottom of the scroll range the last section wins (a short last section
     * never reaches the line); before the first section, the first.
     */
    export function activeSectionIndex(tops: number[], offset: number, atBottom: boolean): number {
        if (tops.length === 0) return -1;
        if (atBottom) return tops.length - 1;
        let index = 0;
        for (let i = 0; i < tops.length; i++) {
            if (tops[i] <= offset + 1) index = i;
        }
        return index;
    }

    /** The in-page `<a href="#id">` links inside `nav`. */
    export function contentsLinks(nav: Element): HTMLAnchorElement[] {
        return Array.from(nav.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')).filter(
            (a) => a.getAttribute("href")!.length > 1,
        );
    }

    // A fragment as an id. A malformed escape ("#100%", "#%E0%A4%A") makes decodeURIComponent throw a URIError, which
    // would stop the component; such a fragment is used as written instead (the Roadmaps audit, 2026-12-16).
    function decodeFragment(fragment: string): string {
        try {
            return decodeURIComponent(fragment);
        } catch {
            return fragment;
        }
    }

    export function contentsLinkId(link: Element): string {
        return decodeFragment((link.getAttribute("href") ?? "").slice(1));
    }

    export function contentsTarget(link: Element, doc: Document | ShadowRoot): HTMLElement | null {
        return doc.getElementById(contentsLinkId(link));
    }
</script>

<script lang="ts">
    // ContentsNav component
    //
    // A headless navigation landmark for a table of contents. Renders a semantic
    // <nav> element with an accessible label. Designed to wrap a ContentsList and
    // ContentsListItem children. Commonly used at the top of documentation pages,
    // articles, or forms with multiple sections.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, required. Accessible name for the navigation landmark (e.g., "Contents").
    //   children — Snippet, required. Typically a ContentsList component.
    //   spy — boolean, default false. Scrollspy: mark the link of the section currently in view.
    //   offset — number, default 0. Scrollspy activation line, in px below the top of `root`
    //     (set it to a fixed header's height, matching the targets' scroll-margin-top).
    //   root — HTMLElement | null, default null (the viewport). A scrolling element other than the viewport.
    //   current — string, default "true". The aria-current token set on the active link.
    //   active — string, bindable. The id of the section currently in view (spy only).
    //   onActiveChange — (id: string) => void, optional. Called when the active section changes.
    //   ...restProps — additional HTML attributes spread onto the <nav>.
    //
    // Scrollspy (spy): the links are the consumer's own `<a href="#id">` elements inside the nav. The
    //   active section is the last one whose top has passed the activation line; at the bottom of the
    //   scroll range the last section is active; before the first section, the first. The active link gets
    //   aria-current={current} and data-active; its ancestor <li>s get data-descendant-active. A click makes
    //   its link active at once and holds it until the scroll settles. Lily never animates or moves focus.
    //
    // Syntax:
    //   <ContentsNav label="Contents">
    //     <ContentsList>
    //       <ContentsListItem><a href="#section">Section</a></ContentsListItem>
    //     </ContentsList>
    //   </ContentsNav>
    //
    // Examples:
    //   <!-- Table of contents with multiple sections -->
    //   <ContentsNav label="On this page">
    //     <ContentsList>
    //       <ContentsListItem><a href="#introduction">Introduction</a></ContentsListItem>
    //       <ContentsListItem><a href="#usage">Usage</a></ContentsListItem>
    //       <ContentsListItem><a href="#examples">Examples</a></ContentsListItem>
    //     </ContentsList>
    //   </ContentsNav>
    //
    // Keyboard:
    //   - None — passive navigation container; keyboard navigation handled by anchor links within items
    //
    // Accessibility:
    //   - aria-label on <nav> provides an accessible name, distinguishing it from other nav regions
    //
    // Internationalization:
    //   - The label prop provides the accessible name; no hardcoded strings
    //   - All link text is provided by consumers through children
    //
    // Claude rules:
    //   - Headless: no CSS, no styles — consumer provides all styling
    //   - Compound component: parent container for ContentsList and ContentsListItem children
    //
    // References:
    //   - WAI-ARIA Navigation Landmark: https://www.w3.org/WAI/ARIA/apd/practices/landmark-regions/
    //   - MDN nav element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/nav

    import type { SvelteHTMLElements } from "svelte/elements";
    import { untrack, type Snippet } from "svelte";

    let {
        class: className = "",
        label,
        children,
        spy = false,
        offset = 0,
        root = null,
        current = "true",
        active = $bindable(""),
        onActiveChange,
        ...restProps
    }: {
        label: string;
        children: Snippet;
        spy?: boolean;
        offset?: number;
        root?: HTMLElement | null;
        current?: string;
        active?: string;
        onActiveChange?: (id: string) => void;
    } & Omit<
        SvelteHTMLElements["nav"],
        "label" | "children" | "spy" | "offset" | "root" | "current" | "active" | "onActiveChange"
    > = $props();

    let navEl: HTMLElement;
    let last = "";

    $effect(() => {
        if (!spy) {
            if (last) {
                last = "";
                active = "";
            }
            return;
        }
        const nav = navEl;
        const doc = nav.ownerDocument;
        if (!doc.defaultView) return;
        const view = doc.defaultView;
        const tree = nav.getRootNode() as Document | ShadowRoot;
        const spyOffset = offset;
        const spyRoot = root;
        const token = current;
        const scroller = spyRoot ?? view;
        let frame: number | undefined;
        let lockTimer: ReturnType<typeof setTimeout> | undefined;
        let hashPending = !!view.location.hash;
        let marked: HTMLAnchorElement | undefined;

        // Save the author's attributes while scroll tracking owns them. A
        // repointed link or a disabled spy should leave no stale current item.
        const original = new Map<Element, Map<string, string | null>>();
        function set(node: Element, name: string, value: string | null) {
            const before = node.getAttribute(name);
            if (before === value) return;
            let attrs = original.get(node);
            if (!attrs) {
                attrs = new Map();
                original.set(node, attrs);
            }
            if (!attrs.has(name)) attrs.set(name, before);
            if (value === null) node.removeAttribute(name);
            else node.setAttribute(name, value);
        }
        function restore() {
            for (const [node, attrs] of original) {
                for (const [name, value] of attrs) {
                    if (value === null) node.removeAttribute(name);
                    else node.setAttribute(name, value);
                }
            }
            original.clear();
        }

        let links = contentsLinks(nav);
        const Observer = view.MutationObserver;
        let dirty = true;
        function mark(link?: HTMLAnchorElement) {
            if (!dirty && link === marked) return;
            dirty = false;
            marked = link;
            for (const a of links) {
                set(a, "aria-current", a === link ? token : null);
                set(a, "data-active", a === link ? "" : null);
            }
            for (const li of nav.querySelectorAll("li")) {
                const ancestor =
                    link && li.contains(link) && li.querySelector(":scope > a") !== link;
                set(li, "data-descendant-active", ancestor ? "" : null);
            }
            const id = link ? contentsLinkId(link) : "";
            if (id === last) return;
            last = id;
            active = id;
            if (id) untrack(() => onActiveChange?.(id));
        }

        function update() {
            if (lockTimer !== undefined) return;
            if (!Observer) readLinks();
            const hash = hashPending ? decodeFragment(view.location.hash.slice(1)) : "";
            const available: HTMLAnchorElement[] = [];
            const tops: number[] = [];
            const base = spyRoot?.getBoundingClientRect().top ?? 0;
            // Sections may be replaced independently of the navigation.
            for (const link of links) {
                const section = contentsTarget(link, tree);
                if (!section) continue;
                if (hash && section.id === hash) return mark(link);
                available.push(link);
                tops.push(section.getBoundingClientRect().top - base);
            }
            const atBottom = spyRoot
                ? spyRoot.scrollTop + spyRoot.clientHeight >= spyRoot.scrollHeight - 1
                : view.innerHeight + view.scrollY >= doc.documentElement.scrollHeight - 1;
            mark(available[activeSectionIndex(tops, spyOffset, atBottom)]);
        }

        function schedule() {
            if (frame !== undefined) return;
            frame = view.requestAnimationFrame(() => {
                frame = undefined;
                update();
            });
        }
        function onScroll() {
            hashPending = false;
            schedule();
        }
        function release() {
            clearTimeout(lockTimer);
            lockTimer = undefined;
            update();
        }
        function onClick(event: MouseEvent) {
            if (
                event.defaultPrevented ||
                event.button !== 0 ||
                event.altKey ||
                event.ctrlKey ||
                event.shiftKey ||
                event.metaKey
            )
                return;
            const link = (event.target as Element)?.closest<HTMLAnchorElement>('a[href^="#"]');
            if (
                !link ||
                !nav.contains(link) ||
                link.hasAttribute("download") ||
                (link.target && link.target !== "_self") ||
                !contentsTarget(link, tree)
            )
                return;
            hashPending = false;
            mark(link);
            clearTimeout(lockTimer);
            lockTimer = setTimeout(release, 1000);
        }
        function onHashChange() {
            // A click can deliver hashchange after scrolling has begun. The
            // click already owns the mark until scrollend, then position wins.
            if (lockTimer !== undefined) return;
            hashPending = !!view.location.hash;
            update();
        }

        scroller.addEventListener("scroll", onScroll, { passive: true });
        scroller.addEventListener("scrollend", release);
        view.addEventListener("resize", schedule);
        view.addEventListener("hashchange", onHashChange);
        nav.addEventListener("click", onClick);
        function readLinks() {
            restore();
            links = contentsLinks(nav);
            dirty = true;
        }
        function refreshLinks() {
            readLinks();
            if (
                lockTimer !== undefined &&
                marked &&
                links.includes(marked) &&
                contentsLinkId(marked) === last &&
                contentsTarget(marked, tree)
            ) {
                mark(marked);
            } else {
                release();
            }
        }
        const mutations = Observer ? new Observer(refreshLinks) : null;
        mutations?.observe(nav, { childList: true, subtree: true, attributeFilter: ["href"] });
        update();

        return () => {
            scroller.removeEventListener("scroll", onScroll);
            scroller.removeEventListener("scrollend", release);
            view.removeEventListener("resize", schedule);
            view.removeEventListener("hashchange", onHashChange);
            nav.removeEventListener("click", onClick);
            mutations?.disconnect();
            if (frame !== undefined) view.cancelAnimationFrame(frame);
            clearTimeout(lockTimer);
            restore();
        };
    });
</script>

<!-- ContentsNav.svelte -->
<nav
    bind:this={navEl}
    class={["contents-nav", className]}
    aria-label={label}
    {...restProps}
>
    {@render children?.()}
</nav>
