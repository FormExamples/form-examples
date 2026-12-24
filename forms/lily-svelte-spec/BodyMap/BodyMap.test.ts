import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { createRawSnippet, flushSync } from "svelte";
import { describe, expect, test } from "vitest";

import Subject from "./BodyMap.svelte";

const regions = [
    { id: "head", label: "Head" },
    { id: "left-arm", label: "Left arm" },
];
const drawing = createRawSnippet(() => ({
    render: () =>
        '<svg viewBox="0 0 10 10"><circle data-region="head" r="2" cx="5" cy="2"></circle><rect data-region="left-arm" x="0" y="4" width="2" height="4"></rect></svg>',
}));

describe("BodyMap", () => {
    test("is a fieldset named by its legend, its drawing hidden, its regions checkboxes", () => {
        render(Subject, { props: { label: "Where is the pain?", regions, children: drawing } });
        const group = screen.getByRole("group", { name: "Where is the pain?" });
        expect(group.tagName).toBe("FIELDSET");
        expect(group.querySelector(".body-map-figure")?.getAttribute("aria-hidden")).toBe("true");
        expect(screen.getAllByRole("checkbox").map((c) => c.getAttribute("value"))).toEqual([
            "head",
            "left-arm",
        ]);
        expect(screen.getByRole("checkbox", { name: "Head" })).toBeTruthy();
    });

    test("Space toggles a region, and the drawing shows it", async () => {
        const user = userEvent.setup();
        render(Subject, { props: { label: "Where is the pain?", regions, children: drawing } });
        const head = screen.getByRole("checkbox", { name: "Head" }) as HTMLInputElement;
        head.focus();
        await user.keyboard(" ");
        expect(head.checked).toBe(true);
        expect(
            document.querySelector('circle[data-region="head"]')?.getAttribute("data-selected"),
        ).toBe("true");
        await user.keyboard(" ");
        expect(head.checked).toBe(false);
        expect(
            document.querySelector('circle[data-region="head"]')?.hasAttribute("data-selected"),
        ).toBe(false);
    });

    test("a click on a drawing shape toggles its region", async () => {
        const user = userEvent.setup();
        render(Subject, { props: { label: "Where is the pain?", regions, children: drawing } });
        await user.click(document.querySelector('rect[data-region="left-arm"]') as Element);
        flushSync();
        expect(
            (screen.getByRole("checkbox", { name: "Left arm" }) as HTMLInputElement).checked,
        ).toBe(true);
    });

    test("chosen regions submit with the form under name", () => {
        render(Subject, {
            props: { label: "Where is the pain?", regions, selected: ["head"], name: "sites" },
        });
        const form = document.createElement("form");
        form.append(document.querySelector(".body-map") as Element);
        expect(new FormData(form).getAll("sites")).toEqual(["head"]);
    });

    test("a click on a shape that is not one of the regions changes nothing", async () => {
        const user = userEvent.setup();
        const stray = createRawSnippet(() => ({
            render: () =>
                '<svg viewBox="0 0 10 10"><circle data-region="tail" r="2" cx="5" cy="8"></circle></svg>',
        }));
        const bound = { selected: [] as string[] };
        render(Subject, {
            props: {
                label: "Where is the pain?",
                regions,
                children: stray,
                get selected() {
                    return bound.selected;
                },
                set selected(v: string[]) {
                    bound.selected = v;
                },
            },
        });
        await user.click(document.querySelector('circle[data-region="tail"]') as Element);
        flushSync();
        expect(bound.selected).toEqual([]);
        for (const box of screen.getAllByRole("checkbox"))
            expect((box as HTMLInputElement).checked).toBe(false);
    });

    test("new and renamed regions reflect an unchanged selection", async () => {
        const { container } = render(Subject, {
            props: { label: "Pain", regions, selected: ["head"], children: drawing },
        });
        const shape = container.querySelector("circle")!.cloneNode() as Element;
        shape.removeAttribute("data-selected");
        container.querySelector("svg")!.append(shape);
        await Promise.resolve();
        expect(shape.hasAttribute("data-selected")).toBe(true);
        shape.setAttribute("data-region", "left-arm");
        await Promise.resolve();
        expect(shape.hasAttribute("data-selected")).toBe(false);
    });
    test("a disabled fieldset blocks clicks on the drawing", async () => {
        const { container } = render(Subject, {
            props: { label: "Pain", regions, disabled: true, children: drawing },
        });
        await userEvent.click(container.querySelector("circle")!);
        expect(container.querySelector("input")!.checked).toBe(false);
    });
    test("external form reset restores both region marks and submitted values", async () => {
        const form = document.body.appendChild(document.createElement("form"));
        form.id = "regions-owner";
        try {
            const { container } = render(Subject, {
                props: {
                    label: "Pain",
                    regions,
                    name: "pain",
                    form: form.id,
                    selected: ["head"],
                    children: drawing,
                },
            });
            await userEvent.click(container.querySelector("rect")!);
            expect(new FormData(form).getAll("pain")).toEqual(["head", "left-arm"]);
            form.reset();
            await new Promise((resolve) => setTimeout(resolve, 0));
            expect(new FormData(form).getAll("pain")).toEqual(["head"]);
            expect(container.querySelector("rect")!.hasAttribute("data-selected")).toBe(false);
            expect(container.querySelector("circle")!.hasAttribute("data-selected")).toBe(true);
        } finally {
            form.remove();
        }
    });
});

test("the external form, checkboxes and drawing agree after cancellation, reset and immediate edits", async () => {
    const form = document.body.appendChild(document.createElement("form"));
    form.id = "map-owner";
    try {
        render(Subject, {
            props: {
                label: "Pain",
                name: "sites",
                form: form.id,
                regions,
                selected: ["head"],
                children: drawing,
            },
        });
        const group = document.querySelector<HTMLFieldSetElement>("fieldset.body-map")!;
        const [head, arm] = group.querySelectorAll<HTMLInputElement>("input");
        const shape = group.querySelector("rect")!;
        const clickShape = () =>
            shape.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
        const check = (values: string[]) => {
            expect(new FormData(form).getAll("sites")).toEqual(values);
            expect([head.checked, arm.checked]).toEqual(
                ["head", "left-arm"].map((id) => values.includes(id)),
            );
            expect(
                [...group.querySelectorAll("[data-selected]")].map((node) =>
                    node.getAttribute("data-region"),
                ),
            ).toEqual(values);
        };
        const settle = async (action: () => void) => {
            action();
            await new Promise((resolve) => setTimeout(resolve, 0));
            flushSync();
        };
        check(["head"]);
        await settle(() => head.click());
        check([]);
        form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
        await settle(() => form.reset());
        check([]);
        await settle(() => {
            form.reset();
            clickShape();
        });
        check(["head", "left-arm"]);
        await settle(() => {
            form.reset();
            head.click();
        });
        check([]);
        await settle(() => form.reset());
        check(["head"]);
        shape.addEventListener("click", (event) => event.preventDefault(), { once: true });
        await settle(clickShape);
        check(["head"]);
        group.disabled = true;
        await settle(clickShape);
        group.disabled = false;
        check(["head"]);
    } finally {
        form.remove();
    }
});
