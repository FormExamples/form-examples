import userEvent from "@testing-library/user-event";
import { fireEvent, render, screen } from "@testing-library/svelte";
import { afterEach, describe, expect, test, vi } from "vitest";

import { resetDevWarnings } from "../dev-warning";
import Host from "./RepeatableFieldsetTestHost.svelte";

const items = () =>
    [...document.querySelectorAll(".repeatable-fieldset-item")] as HTMLFieldSetElement[];
const legends = () => items().map((el) => el.querySelector("legend")?.textContent);

afterEach(() => {
    vi.restoreAllMocks();
    resetDevWarnings();
});

describe("RepeatableFieldset", () => {
    test("Enter adds the first row, then Tab and Space remove it and return to Add", async () => {
        render(Host, { props: { initial: [] } });
        const user = userEvent.setup();
        const root = document.querySelector(".repeatable-fieldset")!;
        const addButton = root.querySelector<HTMLButtonElement>(".repeatable-fieldset-add")!;
        addButton.focus();
        await user.keyboard("{Enter}");

        expect(root.getAttribute("data-count")).toBe("1");
        expect(document.activeElement).toBe(root.querySelector("input"));
        expect(root.querySelector('[role="status"]')?.textContent?.trim()).toBe("Medicine 1 added");
        await user.tab();
        expect(document.activeElement).toBe(root.querySelector(".repeatable-fieldset-remove"));
        await user.keyboard(" ");

        expect(root.getAttribute("data-count")).toBe("0");
        expect(document.activeElement).toBe(addButton);
        expect(root.querySelector('[role="status"]')?.textContent?.trim()).toBe(
            "Medicine 1 removed",
        );
    });

    test("prevented add and remove actions leave the count and status untouched", async () => {
        render(Host, { props: { initial: [{ name: "Aspirin" }] } });
        const root = document.querySelector(".repeatable-fieldset")!;
        for (const kind of ["add", "remove"]) {
            const control = root.querySelector<HTMLButtonElement>(".repeatable-fieldset-" + kind)!;
            control.addEventListener("click", (event) => event.preventDefault(), {
                once: true,
                capture: true,
            });
            await fireEvent.click(control);
            expect(root.getAttribute("data-count")).toBe("1");
            expect(root.querySelector('[role="status"]')?.textContent?.trim()).toBe("");
        }
    });

    test("an explicit focus move before the update settles wins", async () => {
        render(Host, { props: { initial: [{ name: "First" }] } });
        const first = items()[0].querySelector("input")!;
        const add = screen.getByRole("button", { name: "Add another medicine" });
        add.focus();
        add.click();
        first.focus();
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(items()).toHaveLength(2);
        expect(document.activeElement).toBe(first);
    });

    test("renders a fieldset named by its legend, one named fieldset per item", () => {
        render(Host, { props: { initial: [{ name: "Aspirin" }, { name: "Metformin" }] } });
        expect(screen.getByRole("group", { name: "Medicines" }).className).toContain(
            "repeatable-fieldset",
        );
        expect(legends()).toEqual(["Medicine 1", "Medicine 2"]);
        expect(screen.getByRole("group", { name: "Medicine 2" })).toBe(items()[1]);
    });

    test("add appends an item, renumbers, announces, and moves focus to its first field", async () => {
        render(Host, { props: { initial: [{ name: "Aspirin" }] } });
        await fireEvent.click(screen.getByRole("button", { name: "Add another medicine" }));
        expect(legends()).toEqual(["Medicine 1", "Medicine 2"]);
        expect(document.activeElement).toBe(items()[1].querySelector("input"));
        expect(screen.getByRole("status").textContent).toBe("Medicine 2 added");
    });

    test("remove takes out that item, keeps the others' values, and moves focus to the add button", async () => {
        render(Host, {
            props: { initial: [{ name: "Aspirin" }, { name: "Metformin" }, { name: "Ramipril" }] },
        });
        await fireEvent.click(screen.getByRole("button", { name: "Remove medicine 2" }));
        expect(legends()).toEqual(["Medicine 1", "Medicine 2"]);
        expect(screen.getByTestId("names").textContent).toBe("Aspirin|Ramipril");
        expect(items()[1].querySelector("input")?.value).toBe("Ramipril");
        expect(document.activeElement).toBe(
            screen.getByRole("button", { name: "Add another medicine" }),
        );
        expect(screen.getByRole("status").textContent).toBe("Medicine 2 removed");
    });

    test("min leaves out the remove buttons; max disables the add button", () => {
        render(Host, { props: { initial: [{ name: "Aspirin" }], min: 1, max: 1 } });
        expect(screen.queryByRole("button", { name: /Remove/ })).toBeNull();
        expect(
            (screen.getByRole("button", { name: "Add another medicine" }) as HTMLButtonElement)
                .disabled,
        ).toBe(true);
    });

    test("the buttons are real buttons that do not submit a form", () => {
        render(Host, { props: { initial: [{ name: "Aspirin" }] } });
        for (const button of document.querySelectorAll("fieldset button"))
            expect(button.getAttribute("type")).toBe("button");
    });

    test("without addedLabel and removedLabel there is no status region, and adding still works", async () => {
        const { container } = render(Host, {
            props: { initial: [{ name: "Aspirin" }], announce: false },
        });
        expect(screen.queryByRole("status")).toBeNull();
        await fireEvent.click(screen.getByRole("button", { name: "Add another medicine" }));
        expect(container.querySelectorAll(".repeatable-fieldset-item")).toHaveLength(2);
        expect(screen.queryByRole("status")).toBeNull();
        await fireEvent.click(screen.getByRole("button", { name: "Remove medicine 2" }));
        expect(container.querySelectorAll(".repeatable-fieldset-item")).toHaveLength(1);
        expect(screen.queryByRole("status")).toBeNull();
    });

    test("clicking the disabled add button at max does not add an item", async () => {
        const { container } = render(Host, {
            props: { initial: [{ name: "Aspirin" }], min: 1, max: 1 },
        });
        const input = items()[0].querySelector("input") as HTMLInputElement;
        await fireEvent.input(input, { target: { value: "Ibuprofen" } });
        expect(screen.getByTestId("names").textContent).toBe("Ibuprofen");
        await fireEvent.click(screen.getByRole("button", { name: "Add another medicine" }));
        expect(container.querySelectorAll(".repeatable-fieldset-item")).toHaveLength(1);
    });

    test("removing the first item preserves the remaining row and its uncontrolled state", async () => {
        render(Host, { props: { initial: [{ name: "First" }, { name: "Second" }] } });
        const second = items()[1].querySelector("input")!;
        second.setCustomValidity("Review this item");
        await fireEvent.click(screen.getByRole("button", { name: "Remove medicine 1" }));
        const remaining = items()[0].querySelector("input")!;
        expect(remaining).toBe(second);
        expect(remaining.validationMessage).toBe("Review this item");
    });
    test("a double activation in one turn cannot remove the next item too", async () => {
        render(Host, {
            props: { initial: [{ name: "First" }, { name: "Second" }, { name: "Third" }] },
        });
        const remove = screen.getByRole("button", { name: "Remove medicine 1" });
        remove.click();
        remove.click();
        await Promise.resolve();
        expect(screen.getByTestId("names").textContent).toBe("Second|Third");
    });
});

test("a factory changing the list supersedes the pending add", async () => {
    render(Host, {
        props: {
            initial: [{ name: "A" }],
            max: 2,
            duringAdd: (rows: { name: string }[]) => {
                rows.push({ name: "B" });
            },
        },
    });
    await fireEvent.click(screen.getByText("Add another medicine"));
    expect(screen.getByTestId("names").textContent).toBe("A|B");
    expect(screen.getByRole("status").textContent?.trim()).toBe("");
});
