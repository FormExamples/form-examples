// Where focus goes when rows are added and removed quickly, hold nothing focusable, or are plain values.
import { fireEvent, render } from "@testing-library/svelte";
import { createRawSnippet, type Component } from "svelte";
import { expect, test, vi } from "vitest";

import RepeatableFieldset from "./RepeatableFieldset.svelte";
import Host from "./RepeatableFieldsetTestHost.svelte";

const add = (root: Element) => root.querySelector<HTMLElement>(".repeatable-fieldset-add")!;

test("without an items binding each fieldset owns its first row and its focus", async () => {
    const renderNotes = () =>
        render(RepeatableFieldset as unknown as Component, {
            props: {
                legend: "Notes",
                newItem: () => "",
                itemLegend: (n: number) => `Note ${n}`,
                addLabel: "Add",
                removeLabel: (n: number) => `Remove ${n}`,
                item: createRawSnippet(() => ({ render: () => '<input aria-label="Note" />' })),
            } as Record<string, unknown>,
        }).container;
    const first = renderNotes();
    const second = renderNotes();
    await fireEvent.click(add(second));
    expect(first.querySelector("input")).toBeNull();
    expect(second.querySelectorAll("input")).toHaveLength(1);
    expect(document.activeElement).toBe(second.querySelector("input"));
});

test("of two rows added at once, the last takes focus", async () => {
    const { container } = render(Host);
    const first = fireEvent.click(add(container));
    const second = fireEvent.click(add(container));
    await Promise.all([first, second]);
    await Promise.resolve();
    const inputs = container.querySelectorAll("input");
    expect(inputs).toHaveLength(2);
    expect(document.activeElement).toBe(inputs[1]);
});

test("a row added straight after another is removed takes focus, not the add button", async () => {
    const { container } = render(Host, {
        props: { initial: [{ name: "Aspirin" }, { name: "Codeine" }] },
    });
    const passedOver = vi.spyOn(add(container), "focus");
    const removed = fireEvent.click(container.querySelector(".repeatable-fieldset-remove")!);
    const added = fireEvent.click(add(container));
    await Promise.all([removed, added]);
    await Promise.resolve();
    const inputs = container.querySelectorAll("input");
    expect(inputs).toHaveLength(2);
    expect(document.activeElement).toBe(inputs[1]);
    expect(passedOver).not.toHaveBeenCalled();
});

test("rows of plain values work, and a row with nothing to focus takes focus itself", async () => {
    const { container } = render(RepeatableFieldset as unknown as Component, {
        props: {
            legend: "Notes",
            items: ["First", null],
            newItem: () => "New",
            itemLegend: (n: number) => `Note ${n}`,
            addLabel: "Add",
            removeLabel: (n: number) => `Remove ${n}`,
            min: 9,
            item: createRawSnippet((entry: () => unknown) => ({
                render: () => `<p>${String(entry())}</p>`,
            })),
        } as Record<string, unknown>,
    });
    await fireEvent.click(add(container));
    await Promise.resolve();
    const rows = container.querySelectorAll(".repeatable-fieldset-item");
    expect([...rows].map((row) => row.querySelector("p")!.textContent)).toEqual([
        "First",
        "null",
        "New",
    ]);
    expect(document.activeElement).toBe(rows[2]);
});
