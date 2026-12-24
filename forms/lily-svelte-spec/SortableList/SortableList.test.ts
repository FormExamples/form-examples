import { fireEvent, render, screen } from "@testing-library/svelte";
import { describe, expect, test, vi } from "vitest";

import Harness from "./SortableListHarness.test.svelte";

const button = (name: string) => screen.getByRole("button", { name });

describe("SortableList", () => {
    test("is an ordered list named by its label", () => {
        const { container } = render(Harness, { props: { mode: "list" } });
        const list = screen.getByRole("list", { name: "Priorities" });
        expect(list.tagName).toBe("OL");
        expect(list.className).toContain("sortable-list");
        expect(list.className).toContain("extra");
        expect(container.querySelectorAll("li.sortable-list-item")).toHaveLength(2);
    });
});

describe("SortableListItem", () => {
    test("renders its content and two named move buttons", () => {
        render(Harness, { props: { mode: "item" } });
        const li = screen.getByRole("listitem");
        expect(li.className).toContain("sortable-list-item");
        expect(li.textContent).toContain("Milk");
        expect(button("Move Milk up").className).toBe("sortable-list-item-up");
        expect(button("Move Milk down").className).toBe("sortable-list-item-down");
        expect(button("Move Milk up").hasAttribute("aria-disabled")).toBe(false);
        expect(li.querySelectorAll("button")).toHaveLength(2);
    });

    const ends = {
        moveFirstLabel: "Move Milk to the top",
        moveLastLabel: "Move Milk to the bottom",
    };

    test("move to the top and the bottom: two more buttons around up and down, reporting and keeping focus (P77-T3)", async () => {
        const onMoveFirst = vi.fn();
        const onMoveLast = vi.fn();
        render(Harness, { props: { mode: "item", ...ends, onMoveFirst, onMoveLast } });
        const li = screen.getByRole("listitem");
        expect(Array.from(li.querySelectorAll("button"), (b) => b.className)).toEqual([
            "sortable-list-item-first",
            "sortable-list-item-up",
            "sortable-list-item-down",
            "sortable-list-item-last",
        ]);
        const top = button("Move Milk to the top");
        top.focus();
        await fireEvent.click(top);
        expect(onMoveFirst).toHaveBeenCalledTimes(1);
        await vi.waitFor(() => expect(document.activeElement).toBe(top));
        await fireEvent.click(button("Move Milk to the bottom"));
        expect(onMoveLast).toHaveBeenCalledTimes(1);
        await vi.waitFor(() =>
            expect(document.activeElement).toBe(button("Move Milk to the bottom")),
        );
    });

    test("at the ends move to the top and the bottom are aria-disabled and do nothing (P77-T3)", async () => {
        const onMoveFirst = vi.fn();
        const onMoveLast = vi.fn();
        render(Harness, { props: { mode: "ends", ...ends, onMoveFirst, onMoveLast } });
        expect(button("Move Milk to the top").getAttribute("aria-disabled")).toBe("true");
        expect(button("Move Milk to the bottom").getAttribute("aria-disabled")).toBe("true");
        await fireEvent.click(button("Move Milk to the top"));
        await fireEvent.click(button("Move Milk to the bottom"));
        expect(onMoveFirst).not.toHaveBeenCalled();
        expect(onMoveLast).not.toHaveBeenCalled();
    });

    test("each button reports its move and keeps focus", async () => {
        const onMoveUp = vi.fn();
        const onMoveDown = vi.fn();
        render(Harness, { props: { mode: "item", onMoveUp, onMoveDown } });
        const up = button("Move Milk up");
        up.focus();
        await fireEvent.click(up);
        await fireEvent.click(button("Move Milk down"));
        expect(onMoveUp).toHaveBeenCalledTimes(1);
        expect(onMoveDown).toHaveBeenCalledTimes(1);
        await vi.waitFor(() => expect(document.activeElement).toBe(button("Move Milk down")));
    });

    test("at both ends the buttons are aria-disabled and do nothing", async () => {
        const onMoveUp = vi.fn();
        const onMoveDown = vi.fn();
        render(Harness, { props: { mode: "ends", onMoveUp, onMoveDown } });
        expect(button("Move Milk up").getAttribute("aria-disabled")).toBe("true");
        expect(button("Move Milk down").getAttribute("aria-disabled")).toBe("true");
        await fireEvent.click(button("Move Milk up"));
        await fireEvent.click(button("Move Milk down"));
        expect(onMoveUp).not.toHaveBeenCalled();
        expect(onMoveDown).not.toHaveBeenCalled();
    });

    test("focus is put back on the pressed button if a re-render moved it away", async () => {
        // Reinsert the same keyed row so the browser drops focus to the body.
        let dropped = false;
        const onMoveDown = vi.fn(() => {
            const row = button("Move Milk down").closest("li")!;
            const list = row.parentElement!;
            row.remove();
            list.append(row);
            dropped = document.activeElement === document.body;
        });
        render(Harness, { props: { mode: "item", onMoveDown } });
        const down = button("Move Milk down");
        down.focus();
        await fireEvent.click(down);
        expect(dropped).toBe(true);
        await vi.waitFor(() => expect(document.activeElement).toBe(down));
    });
});
