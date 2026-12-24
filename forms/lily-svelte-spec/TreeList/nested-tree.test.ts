import { fireEvent, render } from "@testing-library/svelte";
import { expect, test } from "vitest";

import Host from "./NestedTreeTestHost.svelte";

test("a list inside a tree is a group of that tree, and the arrows walk through both", async () => {
    const { container } = render(Host);
    const [tree, group] = container.querySelectorAll("ol");
    expect(tree.getAttribute("role")).toBe("tree");
    expect(group.getAttribute("role")).toBe("group");
    const items = [...container.querySelectorAll<HTMLElement>('[role="treeitem"]')];
    expect(items.filter((item) => item.tabIndex === 0)).toHaveLength(1);
    items[0].focus();
    for (const next of [items[1], items[2], items[0]]) {
        await fireEvent.keyDown(document.activeElement!, { key: "ArrowDown" });
        expect(document.activeElement).toBe(next);
    }
});
