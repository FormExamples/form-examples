import { fireEvent, render, screen, waitFor } from "@testing-library/svelte";
import { tick } from "svelte";
import { describe, expect, test } from "vitest";

import Subject from "./Combobox.svelte";

function optionsSnippet() {
    return (($anchor: Comment) => {
        const opt = document.createElement("div");
        opt.setAttribute("role", "option");
        opt.textContent = "Apple";
        $anchor.before(opt);
    }) as any;
}

describe("Combobox", () => {
    test("renders a combobox input", () => {
        render(Subject, { props: { label: "Fruit", children: optionsSnippet() } });
        expect(screen.getByRole("combobox")).toBeTruthy();
    });

    test("has aria-label", () => {
        render(Subject, { props: { label: "Search fruit", children: optionsSnippet() } });
        expect(screen.getByRole("combobox", { name: "Search fruit" })).toBeTruthy();
    });

    test("listbox hidden when closed", () => {
        render(Subject, { props: { label: "Fruit", open: false, children: optionsSnippet() } });
        expect(screen.queryByRole("listbox")).toBeNull();
    });

    test("listbox shown when open", () => {
        render(Subject, { props: { label: "Fruit", open: true, children: optionsSnippet() } });
        expect(screen.getByRole("listbox")).toBeTruthy();
    });

    test("has aria-expanded", () => {
        render(Subject, { props: { label: "Fruit", open: true, children: optionsSnippet() } });
        expect(screen.getByRole("combobox").getAttribute("aria-expanded")).toBe("true");
    });

    test("describedBy and invalid reach the input, not the wrapper (P96-T17)", () => {
        const { container } = render(Subject, {
            props: {
                inputId: "person",
                describedBy: "person-desc person-error",
                invalid: true,
                children: optionsSnippet(),
            },
        });
        const input = screen.getByRole("combobox");
        expect(input.getAttribute("aria-describedby")).toBe("person-desc person-error");
        expect(input.getAttribute("aria-invalid")).toBe("true");
        const wrapper = container.querySelector(".combobox")!;
        expect(wrapper.hasAttribute("aria-describedby")).toBe(false);
        expect(wrapper.hasAttribute("aria-invalid")).toBe(false);
    });

    test("no describedBy or invalid renders neither attribute", () => {
        render(Subject, { props: { label: "Fruit", children: optionsSnippet() } });
        const input = screen.getByRole("combobox");
        expect(input.hasAttribute("aria-describedby")).toBe(false);
        expect(input.hasAttribute("aria-invalid")).toBe(false);
    });

    test("passes through attributes", () => {
        render(Subject, { props: { label: "F", "data-testid": "cb", children: optionsSnippet() } });
        expect(screen.getByTestId("cb")).toBeTruthy();
    });

    test("Escape closes the listbox and collapses the combobox", async () => {
        render(Subject, { props: { label: "Fruit", open: true, children: optionsSnippet() } });
        const input = screen.getByRole("combobox");
        await fireEvent.keyDown(input, { key: "Escape" });
        expect(screen.queryByRole("listbox")).toBeNull();
        expect(input.getAttribute("aria-expanded")).toBe("false");
    });

    test("announces the consumer's count when typing pauses, and says when nothing matches", async () => {
        const { rerender } = render(Subject, {
            props: {
                label: "Medicine",
                open: true,
                resultCount: 4,
                resultsLabel: (n: number) => `${n} matches`,
                noResultsLabel: "No matches",
                statusDelay: 0,
                children: optionsSnippet(),
            },
        });
        // waitFor, not a fixed sleep: under a loaded CI machine a 10 ms sleep could finish before the status timer.
        const status = screen.getByRole("status");
        await waitFor(() => expect(status.textContent?.trim()).toBe("4 matches"));
        await rerender({ resultCount: 0 });
        await waitFor(() => expect(status.textContent?.trim()).toBe("No matches"));
        expect(status.getAttribute("data-results")).toBe("0");
    });

    test("renders no status without the consumer's words", () => {
        render(Subject, {
            props: { label: "Medicine", resultCount: 3, children: optionsSnippet() },
        });
        expect(screen.queryByRole("status")).toBeNull();
    });

    test("clears status when closed or when zero results have no noResultsLabel", async () => {
        const { rerender } = render(Subject, {
            props: {
                label: "Medicine",
                open: true,
                resultCount: 2,
                resultsLabel: (n: number) => `${n} matches`,
                statusDelay: 0,
                children: optionsSnippet(),
            },
        });
        const status = screen.getByRole("status");
        await waitFor(() => expect(status.textContent?.trim()).toBe("2 matches"));

        await rerender({ resultCount: 0 });
        await waitFor(() => expect(status.textContent?.trim()).toBe(""));

        await rerender({ resultCount: 2 });
        await waitFor(() => expect(status.textContent?.trim()).toBe("2 matches"));

        await rerender({ open: false });
        await waitFor(() => expect(status.textContent?.trim()).toBe(""));
    });

    // P96-T45: with a name, the chosen option's value goes with the form, not the words in the field.
    describe("as a form field (P96-T45)", () => {
        function valueOptions() {
            return (($anchor: Comment) => {
                const opt = document.createElement("div");
                opt.setAttribute("role", "option");
                opt.dataset["value"] = "amoxicillin";
                opt.textContent = "Amoxicillin";
                $anchor.before(opt);
            }) as any;
        }

        test("typing immediately after reset wins over pending restoration", async () => {
            const form = document.createElement("form");
            document.body.append(form);
            render(Subject, {
                target: form,
                props: { label: "Medicine", name: "medicine", children: valueOptions() },
            });
            const input = screen.getByRole("combobox") as HTMLInputElement;

            form.reset();
            await fireEvent.input(input, { target: { value: "fresh" } });
            await new Promise((resolve) => setTimeout(resolve, 0));
            await tick();
            expect(input.value).toBe("fresh");
            expect(new FormData(form).get("medicine")).toBe("");
            form.remove();
        });

        test("reset drops a stale highlight before Enter and preserves fresh arrow navigation", async () => {
            const form = document.createElement("form");
            document.body.append(form);
            render(Subject, {
                target: form,
                props: { label: "Medicine", name: "medicine", children: valueOptions() },
            });
            const input = screen.getByRole("combobox") as HTMLInputElement;

            await fireEvent.keyDown(input, { key: "ArrowDown" });
            form.reset();
            await fireEvent.keyDown(input, { key: "Enter" });
            await new Promise((resolve) => setTimeout(resolve, 0));
            expect(new FormData(form).get("medicine")).toBe("");
            expect(input.hasAttribute("aria-activedescendant")).toBe(false);
            expect(input.getAttribute("aria-expanded")).toBe("false");
            form.reset();
            await fireEvent.keyDown(input, { key: "ArrowDown" });

            await new Promise((resolve) => setTimeout(resolve, 0));
            await tick();

            expect(input.getAttribute("aria-expanded")).toBe("true");
            expect(input.getAttribute("aria-activedescendant")).toBeTruthy();
            form.remove();
        });

        test("a value the page sets immediately after reset wins over pending restoration", async () => {
            const form = document.createElement("form");
            document.body.append(form);
            const props = { label: "Medicine", name: "medicine", children: valueOptions() };
            const { rerender } = render(Subject, { target: form, props });
            const input = screen.getByRole("combobox") as HTMLInputElement;

            form.reset();
            await rerender({ ...props, value: "Amoxicillin", selected: "amoxicillin" });
            await new Promise((resolve) => setTimeout(resolve, 0));
            await tick();
            expect(input.value).toBe("Amoxicillin");
            expect(new FormData(form).get("medicine")).toBe("amoxicillin");
            form.remove();
        });

        test("a render between the reset and its restoration does not lose the reset", async () => {
            const form = document.createElement("form");
            document.body.append(form);
            const props = { label: "Medicine", name: "medicine", children: valueOptions() };
            const { rerender } = render(Subject, { target: form, props });
            const input = screen.getByRole("combobox") as HTMLInputElement;
            await fireEvent.keyDown(input, { key: "ArrowDown" });
            await fireEvent.keyDown(input, { key: "Enter" });
            expect(new FormData(form).get("medicine")).toBe("amoxicillin");

            form.reset();
            await rerender({ ...props, label: "Medicine name" });
            await new Promise((resolve) => setTimeout(resolve, 0));
            await tick();
            expect(input.value).toBe("");
            expect(new FormData(form).get("medicine")).toBe("");
            form.remove();
        });

        test("choosing an option immediately after reset wins over pending restoration", async () => {
            const form = document.createElement("form");
            document.body.append(form);
            render(Subject, {
                target: form,
                props: { label: "Medicine", name: "medicine", children: valueOptions() },
            });
            const input = screen.getByRole("combobox") as HTMLInputElement;

            form.reset();
            await fireEvent.keyDown(input, { key: "ArrowDown" });
            await fireEvent.keyDown(input, { key: "Enter" });
            await new Promise((resolve) => setTimeout(resolve, 0));
            await tick();
            expect(new FormData(form).get("medicine")).toBe("amoxicillin");
            form.remove();
        });

        test("sends the chosen option's data-value, clears it when the person types, and a reset restores it", async () => {
            const form = document.createElement("form");
            document.body.append(form);
            render(Subject, {
                target: form,
                props: { label: "Medicine", name: "medicine", children: valueOptions() },
            });
            expect(new FormData(form).get("medicine")).toBe("");
            const input = screen.getByRole("combobox") as HTMLInputElement;
            await fireEvent.keyDown(input, { key: "ArrowDown" });
            await fireEvent.keyDown(input, { key: "Enter" });
            expect(new FormData(form).get("medicine")).toBe("amoxicillin");

            await fireEvent.input(input, { target: { value: "amox" } });
            expect(new FormData(form).get("medicine")).toBe("");

            await fireEvent.keyDown(input, { key: "ArrowDown" });
            await fireEvent.keyDown(input, { key: "Enter" });
            expect(new FormData(form).get("medicine")).toBe("amoxicillin");
            form.reset();
            await new Promise((resolve) => setTimeout(resolve, 0));
            await tick();
            expect(new FormData(form).get("medicine")).toBe("");
            expect(input.value).toBe("");
            form.remove();
        });

        test("a selection given first is sent, and is what a reset returns to", async () => {
            const form = document.createElement("form");
            document.body.append(form);
            render(Subject, {
                target: form,
                props: {
                    label: "Medicine",
                    name: "medicine",
                    value: "Amoxicillin",
                    selected: "amoxicillin",
                    children: valueOptions(),
                },
            });
            const input = screen.getByRole("combobox") as HTMLInputElement;
            expect(new FormData(form).get("medicine")).toBe("amoxicillin");
            await fireEvent.input(input, { target: { value: "x" } });
            expect(new FormData(form).get("medicine")).toBe("");
            form.reset();
            await new Promise((resolve) => setTimeout(resolve, 0));
            await tick();
            expect(new FormData(form).get("medicine")).toBe("amoxicillin");
            expect(input.value).toBe("Amoxicillin");
            form.remove();
        });

        test("a cancelled reset leaves the text and the selection as the person left them", async () => {
            const form = document.createElement("form");
            form.addEventListener("reset", (event) => event.preventDefault());
            document.body.append(form);
            render(Subject, {
                target: form,
                props: { label: "Medicine", name: "medicine", children: valueOptions() },
            });
            const input = screen.getByRole("combobox") as HTMLInputElement;
            await fireEvent.keyDown(input, { key: "ArrowDown" });
            await fireEvent.keyDown(input, { key: "Enter" });
            const chosen = input.value;
            expect(new FormData(form).get("medicine")).toBe("amoxicillin");
            form.reset();
            await new Promise((resolve) => setTimeout(resolve, 0));
            await tick();
            expect(new FormData(form).get("medicine")).toBe("amoxicillin");
            expect(input.value).toBe(chosen);
            form.remove();
        });

        test("without a name there is no hidden input", () => {
            const { container } = render(Subject, {
                props: { label: "Medicine", children: valueOptions() },
            });
            expect(container.querySelector('input[type="hidden"]')).toBeNull();
        });
    });
});

test("labelledBy names the suggestion list as it names the field (tasks.md P85-T24)", () => {
    const { container } = render(Subject, {
        props: { labelledBy: "heading", children: optionsSnippet() },
    });
    const list = container.querySelector('[role="listbox"]')!;
    expect(list.getAttribute("aria-labelledby")).toBe("heading");
    expect(list.hasAttribute("aria-label")).toBe(false);
});

test.each(["app", "a"])(
    "a fresh query %s entered during reset keeps the new suggestions open",
    async (query) => {
        const form = document.createElement("form");
        document.body.append(form);
        try {
            const { container } = render(Subject, {
                target: form,
                props: {
                    label: "Fruit",
                    value: "a",
                    children: optionsSnippet(),
                    name: "fruit",
                    selected: "old",
                },
            });
            const input = container.querySelector("input")!;
            await fireEvent.input(input, { target: { value: "previous" } });
            form.reset();
            await fireEvent.input(input, { target: { value: query } });
            await fireEvent.keyDown(input, { key: "ArrowDown" });
            await new Promise((resolve) => setTimeout(resolve, 0));
            expect(input.value).toBe(query);
            expect(input.getAttribute("aria-expanded")).toBe("true");
            expect(input.hasAttribute("aria-activedescendant")).toBe(true);
            expect(new FormData(form).get("fruit")).toBe("");
        } finally {
            form.remove();
        }
    },
);
