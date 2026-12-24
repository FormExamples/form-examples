import { fireEvent, render } from "@testing-library/svelte";
import { createRawSnippet, tick } from "svelte";
import { expect, test, vi } from "vitest";
import Listbox from "./Listbox.svelte";

const choices = createRawSnippet(() => ({
    render: () => `<div role="group">
    <div role="option" id="first">Apricot</div>
    <div hidden><div role="option" id="hidden">Blackberry</div></div>
    <div role="option" id="selected" aria-selected="true" tabindex="-1">Cherry</div>
    <button type="button" role="option" id="disabled" disabled>Damson</button>
    <div role="option" id="last" tabindex="-1">Elderberry</div>
</div>`,
}));

function setup(navigation: "roving-focus" | "active-descendant" = "roving-focus") {
    const onActivate = vi.fn();
    const { container, rerender } = render(Listbox, {
        props: {
            label: "Fruit",
            navigation,
            activeIndex: 0,
            typeahead: true,
            children: choices,
            onActivate,
        },
    });
    const root = container.querySelector<HTMLElement>('[role="listbox"]')!;
    const options = Array.from(root.querySelectorAll<HTMLElement>('[role="option"]'));
    const stops = () =>
        options.filter((option) => option.tabIndex === 0).map((option) => option.id);
    return { onActivate, root, options, stops, rerender };
}

test("roving focus skips unavailable options and leaves selection alone", async () => {
    const {
        options: [first, , selected, , last],
        stops,
    } = setup();
    expect(stops()).toEqual(["selected"]);
    selected.focus();
    await fireEvent.keyDown(selected, { key: "ArrowDown" });
    expect(document.activeElement).toBe(last);
    expect(stops()).toEqual(["last"]);
    expect(selected.getAttribute("aria-selected")).toBe("true");
    await fireEvent.keyDown(last, { key: "ArrowDown" });
    expect(document.activeElement).toBe(first);
    await fireEvent.keyDown(first, { key: "ArrowDown" });
    expect(document.activeElement).toBe(selected);
});

test("changing focus mode restores the consumer's tabindex attributes", async () => {
    const { root, options, stops, rerender } = setup();
    options[0].focus();
    expect(stops()).toEqual(["first"]);
    await rerender({ navigation: "active-descendant" });
    expect(options.map((item) => item.getAttribute("tabindex"))).toEqual([
        null,
        null,
        "-1",
        null,
        "-1",
    ]);
    await rerender({ navigation: "roving-focus", tabindex: 0 });
    expect(root.tabIndex).toBe(0);
    expect(stops()).toEqual([]);
});

test("a removed option regains its original tab stop and the list gets a new entry point", async () => {
    const { options, stops } = setup();
    const selected = options[2];
    selected.remove();
    await tick();
    expect(selected.tabIndex).toBe(-1);
    expect(stops()).toEqual(["first"]);
});

test("active descendant ignores hidden entries without renumbering activation callbacks", async () => {
    const { root, onActivate, options } = setup("active-descendant");
    await fireEvent.keyDown(root, { key: "ArrowDown" });
    expect(root.getAttribute("aria-activedescendant")).toBe("selected");
    await fireEvent.keyDown(root, { key: "Enter" });
    expect(onActivate).toHaveBeenCalledWith(2);
    options[2].setAttribute("aria-disabled", "true");
    await fireEvent.keyDown(root, { key: "Enter" });
    expect(onActivate).toHaveBeenCalledTimes(1);
    options[2].setAttribute("aria-hidden", "true");
    await tick();
    expect(root.hasAttribute("aria-activedescendant")).toBe(false);
    await fireEvent.keyDown(root, { key: "ArrowDown" });
    expect(root.getAttribute("aria-activedescendant")).toBe("disabled");
    await fireEvent.keyDown(root, { key: "Enter" });
    expect(onActivate).toHaveBeenCalledTimes(1);
});

test("typeahead uses the latest label and id even before mutation observers run", async () => {
    const { root, options } = setup("active-descendant");
    options[4].id = "updated";
    options[4].setAttribute("aria-label", "Zucchini");
    root.dispatchEvent(new KeyboardEvent("keydown", { key: "z", bubbles: true, cancelable: true }));
    await tick();
    expect(root.getAttribute("aria-activedescendant")).toBe("updated");
});

test("consumer cancellation, composition and nested controls keep their own arrows", async () => {
    const { root, rerender } = setup("active-descendant");
    const cancel = vi.fn((event: KeyboardEvent) => event.preventDefault());
    await rerender({ onkeydown: cancel });
    await fireEvent.keyDown(root, { key: "ArrowDown" });
    expect(cancel).toHaveBeenCalledOnce();
    await rerender({ onkeydown: undefined });
    await fireEvent.keyDown(root, { key: "ArrowDown", isComposing: true });
    await fireEvent.keyDown(root, { key: "ArrowDown", keyCode: 229 });
    const input = document.createElement("input");
    root.append(input);
    await fireEvent.keyDown(input, { key: "ArrowDown" });
    const nested = document.createElement("div");
    nested.setAttribute("role", "listbox");
    nested.innerHTML = '<div role="option" id="nested">Nested</div>';
    root.append(nested);
    await fireEvent.keyDown(nested, { key: "ArrowDown" });
    expect(root.getAttribute("aria-activedescendant")).toBe("first");
    expect(cancel).toHaveBeenCalledOnce();
    await fireEvent.keyDown(root, { key: "End" });
    expect(root.getAttribute("aria-activedescendant")).toBe("last");
});
