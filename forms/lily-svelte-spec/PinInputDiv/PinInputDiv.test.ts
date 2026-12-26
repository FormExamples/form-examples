import { fireEvent, render, screen } from "@testing-library/svelte";
import { userEvent, type UserEvent } from "@testing-library/user-event";
import { describe, expect, test } from "vitest";

import Subject from "./PinInputDiv.svelte";

describe("PinInputDiv", () => {
    test("renders a group element with aria-label", () => {
        render(Subject, { props: { label: "Enter PIN" } });

        const group = screen.getByRole("group");
        expect(group.getAttribute("aria-label")).toBe("Enter PIN");
    });

    test("renders 4 digit inputs by default", () => {
        render(Subject, { props: { label: "Enter PIN" } });

        const inputs = screen.getAllByRole("textbox");
        expect(inputs.length).toBe(4);
    });

    test("renders custom number of digit inputs", () => {
        render(Subject, { props: { label: "Enter Code", length: 6 } });

        const inputs = screen.getAllByRole("textbox");
        expect(inputs.length).toBe(6);
    });

    test("each input has numeric inputmode", () => {
        render(Subject, { props: { label: "Enter PIN" } });

        const inputs = screen.getAllByRole("textbox");
        for (const input of inputs) {
            expect(input.getAttribute("inputmode")).toBe("numeric");
        }
    });

    test("each input has maxlength of 1", () => {
        render(Subject, { props: { label: "Enter PIN" } });

        const inputs = screen.getAllByRole("textbox");
        for (const input of inputs) {
            expect((input as HTMLInputElement).maxLength).toBe(1);
        }
    });

    test("each input has an accessible digit label", () => {
        render(Subject, {
            props: {
                label: "Enter PIN",
                digitLabel: (n: number, of: number) => `Digit ${n} of ${of}`,
            },
        });

        expect(screen.getByLabelText("Digit 1 of 4")).toBeTruthy();
        expect(screen.getByLabelText("Digit 2 of 4")).toBeTruthy();
        expect(screen.getByLabelText("Digit 3 of 4")).toBeTruthy();
        expect(screen.getByLabelText("Digit 4 of 4")).toBeTruthy();
    });

    test("digit labels reflect custom length", () => {
        render(Subject, {
            props: {
                label: "Enter Code",
                length: 6,
                digitLabel: (n: number, of: number) => `Digit ${n} of ${of}`,
            },
        });

        expect(screen.getByLabelText("Digit 1 of 6")).toBeTruthy();
        expect(screen.getByLabelText("Digit 6 of 6")).toBeTruthy();
    });

    test("all inputs are disabled when disabled prop is true", () => {
        render(Subject, { props: { label: "Enter PIN", disabled: true } });

        const inputs = screen.getAllByRole("textbox");
        for (const input of inputs) {
            expect((input as HTMLInputElement).disabled).toBe(true);
        }
    });

    test("a key that reaches a disabled input changes nothing", async () => {
        render(Subject, { props: { label: "Enter PIN", value: "12", disabled: true } });

        const inputs = screen.getAllByRole("textbox") as HTMLInputElement[];
        await fireEvent.keyDown(inputs[0], { key: "Backspace" });
        expect(inputs.map((input) => input.value)).toEqual(["1", "2", "", ""]);
    });

    test("all inputs are enabled by default", () => {
        render(Subject, { props: { label: "Enter PIN" } });

        const inputs = screen.getAllByRole("textbox");
        for (const input of inputs) {
            expect((input as HTMLInputElement).disabled).toBe(false);
        }
    });

    test("passes through additional HTML attributes to the group", () => {
        render(Subject, {
            props: { label: "Enter PIN", "data-testid": "pin-group" },
        });

        const group = screen.getByTestId("pin-group");
        expect(group).toBeTruthy();
    });

    test("passes through id attribute to the group", () => {
        render(Subject, { props: { label: "Enter PIN", id: "my-pin" } });

        const group = screen.getByRole("group");
        expect(group.getAttribute("id")).toBe("my-pin");
    });
});

/** Render inside a real <form>, so form.reset() reaches the component. */
function inForm(props: Record<string, unknown>): HTMLFormElement {
    const form = document.createElement("form");
    document.body.appendChild(form);
    render(Subject, { target: form, props: props as any });
    return form;
}

const afterReset = () => new Promise((resolve) => setTimeout(resolve, 0));

describe("initial value and form reset", () => {
    test("the initial value fills the digit inputs instead of being cleared on mount", () => {
        const form = inForm({ label: "PIN", length: 4, value: "12" });
        const values = [...form.querySelectorAll<HTMLInputElement>("input")].map(
            (input) => input.value,
        );
        expect(values).toEqual(["1", "2", "", ""]);
    });

    test("a form reset restores the initial digits", async () => {
        const form = inForm({ label: "PIN", length: 2, value: "1" });
        const inputs = form.querySelectorAll<HTMLInputElement>("input");
        inputs[1].value = "7";
        await fireEvent.input(inputs[1]);
        form.reset();
        await afterReset();
        expect([...inputs].map((input) => input.value)).toEqual(["1", ""]);
    });

    test("a cancelled form reset leaves the entered digits intact", async () => {
        const form = inForm({ label: "PIN", length: 2, value: "1" });
        const inputs = form.querySelectorAll<HTMLInputElement>("input");
        inputs[1].value = "7";
        await fireEvent.input(inputs[1]);
        form.addEventListener("reset", (event) => event.preventDefault());
        form.dispatchEvent(new Event("reset", { cancelable: true }));
        await afterReset();
        expect(inputs[1].value).toBe("7");
    });

    test("a form reset handles unmount before the queued reset callback runs", async () => {
        const form = document.createElement("form");
        document.body.appendChild(form);
        const { rerender } = render(Subject, {
            target: form,
            props: { label: "PIN", length: 2, value: "12" },
        });
        form.dispatchEvent(new Event("reset", { cancelable: true }));
        await rerender({ label: "PIN", length: 1, value: "1" });
        await afterReset();
        expect(form.querySelectorAll("input")).toHaveLength(1);
    });
});

describe("no English default", () => {
    test("without digitLabel each input is named by the group's own label", () => {
        render(Subject, { props: { label: "Código", length: 2 } });
        expect(
            screen.getAllByLabelText("Código").filter((el) => el.tagName === "INPUT"),
        ).toHaveLength(2);
        expect(screen.queryByLabelText(/Digit/)).toBeNull();
    });

    test("ArrowRight and ArrowLeft move focus between the digit inputs", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { label: "PIN" } });
        const inputs = screen.getAllByRole("textbox") as HTMLInputElement[];
        inputs[1].focus();
        await user.keyboard("{ArrowRight}");
        expect(document.activeElement).toBe(inputs[2]);
        await user.keyboard("{ArrowLeft}{ArrowLeft}");
        expect(document.activeElement).toBe(inputs[0]);
    });

    test("Backspace in an empty input moves to the previous one and clears it", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { label: "PIN" } });
        const inputs = screen.getAllByRole("textbox") as HTMLInputElement[];
        inputs[0].focus();
        await user.keyboard("1");
        expect(document.activeElement).toBe(inputs[1]);
        await user.keyboard("{Backspace}");
        expect(document.activeElement).toBe(inputs[0]);
        expect(inputs[0].value).toBe("");
    });

    test("Backspace in a filled input clears that digit without moving focus", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { label: "PIN", value: "12" } });
        const inputs = screen.getAllByRole("textbox") as HTMLInputElement[];
        inputs[1].focus();
        await user.keyboard("{Backspace}");
        expect(document.activeElement).toBe(inputs[1]);
        expect(inputs[1].value).toBe("");
        expect(inputs[0].value).toBe("1");
    });

    test("a character that is not a digit is refused and the input keeps its digit", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { label: "PIN" } });
        const inputs = screen.getAllByRole("textbox") as HTMLInputElement[];
        inputs[0].focus();
        await user.keyboard("a");
        expect(inputs[0].value).toBe("");
        expect(document.activeElement).toBe(inputs[0]);
    });
});

describe("PinInputDiv in right-to-left", () => {
    // The horizontal arrows swap where the computed direction is rtl (tasks.md P68-T1).
    test("swaps the left and right arrows", async () => {
        render(Subject, { props: { label: "PIN" } });
        const inputs = [...document.querySelectorAll<HTMLInputElement>(".pin-input-div input")];
        for (const input of inputs) input.style.direction = "rtl";
        inputs[0].focus();
        await fireEvent.keyDown(inputs[0], { key: "ArrowLeft" });
        expect(document.activeElement).toBe(inputs[1]);
        await fireEvent.keyDown(inputs[1], { key: "ArrowRight" });
        expect(document.activeElement).toBe(inputs[0]);
    });
});

describe("PinInputDiv and modifier keys", () => {
    // With Alt, Ctrl or Meta held the key is the browser's (tasks.md P69-T2); the plain key shows the setup bites.
    test("leaves Alt, Ctrl and Meta to the browser", () => {
        const { container } = render(Subject, { props: { label: "L" } });
        const [first, second] = container.querySelectorAll("input");
        first.focus();
        for (const modifier of ["altKey", "ctrlKey", "metaKey"]) {
            fireEvent.keyDown(first, { key: "ArrowRight", [modifier]: true });
            expect(document.activeElement).toBe(first);
        }
        fireEvent.keyDown(first, { key: "ArrowRight" });
        expect(document.activeElement).toBe(second);
    });
});

test("aria-labelledby names the group and the fields inside it (tasks.md P85-T24)", () => {
    const { container } = render(Subject, { props: { "aria-labelledby": "heading" } });
    for (const field of container.querySelectorAll("input")) {
        expect(field.getAttribute("aria-labelledby")).toBe("heading");
        expect(field.hasAttribute("aria-label")).toBe(false);
    }
    expect(container.querySelector("input")).not.toBeNull();
});

test.each(["reset", "cancel", "backspace", "composition", "autofill"])(
    "digit boxes keep their positions across %s",
    async (mode) => {
        const form = document.body.appendChild(document.createElement("form"));
        render(Subject, { target: form, props: { label: "Code", value: "123" } });
        try {
            const boxes = Array.from(form.querySelectorAll<HTMLInputElement>("input"));
            const read = () => boxes.map((box) => box.value).join("");
            const edit = async (i: number, value: string) => {
                await fireEvent.input(boxes[i], { target: { value } });
            };
            await edit(0, "9");
            await edit(3, "8");
            expect(read()).toBe("9238");
            const last = boxes[3];
            last.focus();
            if (mode === "composition") {
                for (const init of [{ isComposing: true }, { keyCode: 229 }]) {
                    const event = new KeyboardEvent("keydown", {
                        key: "Backspace",
                        bubbles: true,
                        cancelable: true,
                        ...init,
                    });
                    last.dispatchEvent(event);
                    expect(event.defaultPrevented).toBe(false);
                }
                last.dispatchEvent(
                    new KeyboardEvent("keydown", {
                        key: "ArrowLeft",
                        shiftKey: true,
                        bubbles: true,
                    }),
                );

                expect(document.activeElement).toBe(last);
                expect(boxes.map((box) => box.value)).toEqual(["9", "2", "3", "8"]);
                return;
            }
            if (mode === "cancel")
                form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
            form.reset();
            if (mode === "autofill") {
                // A cancelled second reset must not hide the completed one.
                form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
                form.reset();
                await edit(1, "6540");
                expect(read()).toBe("1654");
                await new Promise((resolve) => setTimeout(resolve, 0));

                expect(boxes.map((box) => box.value)).toEqual(["1", "6", "5", "4"]);
                expect(document.activeElement).toBe(last);
                return;
            }
            if (mode === "backspace") {
                const event = new KeyboardEvent("keydown", {
                    key: "Backspace",
                    cancelable: true,
                    bubbles: true,
                });
                last.dispatchEvent(event);

                expect(event.defaultPrevented).toBe(true);
                expect(document.activeElement).toBe(boxes[2]);
            } else {
                await edit(1, "7");
                expect(read()).toBe(mode === "cancel" ? "9738" : "173");
            }
            await new Promise((resolve) => setTimeout(resolve, 0));
            const expected =
                mode === "cancel"
                    ? ["9", "7", "3", "8"]
                    : mode === "backspace"
                      ? ["1", "2", "", ""]
                      : ["1", "7", "3", ""];
            expect(boxes.map((box) => box.value)).toEqual(expected);
            expect(read()).toBe(expected.join(""));
        } finally {
            form.remove();
        }
    },
);
