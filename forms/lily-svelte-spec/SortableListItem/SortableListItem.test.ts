import userEvent from "@testing-library/user-event";
import { createRawSnippet } from "svelte";
import Subject from "./SortableListItem.svelte";
import { render, screen } from "@testing-library/svelte";
import { describe, expect, test, vi } from "vitest";

import Harness from "../SortableList/SortableListHarness.test.svelte";

describe("SortableListItem", () => {
    function row(onMoveDown: () => void) {
        render(Subject, {
            props: {
                moveUpLabel: "Up",
                moveDownLabel: "Down",
                onMoveDown,
                children: createRawSnippet(() => ({ render: () => "<span>Milk</span>" })),
            },
        });
        const [up, down] = screen.getAllByRole("button");

        return { up, down };
    }

    test("Enter and Space report one move each and keep the button ready for another", async () => {
        const user = userEvent.setup();
        const move = vi.fn();
        const { down } = row(move);
        down.focus();
        await user.keyboard("{Enter}");
        expect(move).toHaveBeenCalledOnce();
        await user.keyboard(" ");
        expect(move).toHaveBeenCalledTimes(2);
        expect(document.activeElement).toBe(down);
        expect(down.getAttribute("aria-label")).toBe("Down");
    });

    test("respects focus moved by a consumer during the move callback", async () => {
        const { up, down } = row(() => up.focus());
        down.focus();
        down.click();
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(document.activeElement).toBe(up);
    });

    test("a later focus change wins over a delayed render", async () => {
        const { up, down } = row(vi.fn());
        down.focus();
        down.click();
        await Promise.resolve();
        up.focus();
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(document.activeElement).toBe(up);
    });

    test("is a list item with two named move buttons; its moves are tested in SortableList's tests", () => {
        render(Harness, { props: { mode: "item" } });
        const li = screen.getByRole("listitem");
        expect(li.className).toContain("sortable-list-item");
        expect(screen.getByRole("button", { name: "Move Milk up" }).getAttribute("type")).toBe(
            "button",
        );
        expect(screen.getByRole("button", { name: "Move Milk down" }).getAttribute("type")).toBe(
            "button",
        );
    });

    test("a cancelled click does not move the row", () => {
        const onMoveDown = vi.fn();
        render(Subject, {
            props: {
                moveUpLabel: "Up",
                moveDownLabel: "Down",
                children: createRawSnippet(() => ({ render: () => "<span>Milk</span>" })),
                onMoveDown,
            },
        });
        const button = screen.getByRole("button", { name: "Down" });
        button.addEventListener("click", (event) => event.preventDefault(), { capture: true });
        button.click();
        expect(onMoveDown).not.toHaveBeenCalled();
    });
});
