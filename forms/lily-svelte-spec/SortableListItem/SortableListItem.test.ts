import { render, screen } from "@testing-library/svelte";
import { describe, expect, test } from "vitest";

import Harness from "../SortableList/SortableListHarness.test.svelte";

describe("SortableListItem", () => {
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
});
