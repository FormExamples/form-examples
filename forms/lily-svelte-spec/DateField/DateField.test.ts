import { fireEvent, render, screen } from "@testing-library/svelte";
import { describe, expect, test } from "vitest";

import Subject from "./DateField.svelte";
import Host from "./DateFieldTestHost.svelte";

const labels = { dayLabel: "Day", monthLabel: "Month", yearLabel: "Year" };

describe("DateField", () => {
    test("renders a fieldset named by its legend, with three labelled parts", () => {
        const { container } = render(Subject, { props: { label: "Date of birth", ...labels } });
        const fieldset = container.querySelector("fieldset.date-field")!;
        expect(fieldset).toBeTruthy();
        expect(screen.getByRole("group", { name: "Date of birth" })).toBe(fieldset);
        for (const name of ["Day", "Month", "Year"]) {
            const input = screen.getByLabelText(name) as HTMLInputElement;
            expect(input.type).toBe("text");
            expect(input.getAttribute("inputmode")).toBe("numeric");
        }
    });

    test("puts the parts in ISO 8601 order by default, and in the order asked for", () => {
        const order = (container: HTMLElement) =>
            [...container.querySelectorAll("input")].map((input) => input.className);
        const { container, unmount } = render(Subject, { props: { label: "D", ...labels } });
        expect(order(container)).toEqual(["date-field-year", "date-field-month", "date-field-day"]);
        unmount();
        const dmy = render(Subject, { props: { label: "D", ...labels, order: "dmy" } });
        expect(order(dmy.container)).toEqual([
            "date-field-day",
            "date-field-month",
            "date-field-year",
        ]);
    });

    test("fills the parts from value, and names them from name", () => {
        render(Subject, { props: { label: "D", ...labels, value: "2007-03-27", name: "dob" } });
        const day = screen.getByLabelText("Day") as HTMLInputElement;
        expect(day.value).toBe("27");
        expect(day.name).toBe("dob-day");
        expect((screen.getByLabelText("Month") as HTMLInputElement).value).toBe("03");
        expect((screen.getByLabelText("Year") as HTMLInputElement).value).toBe("2007");
    });

    test("keeps the parts as typed while the date is incomplete", async () => {
        render(Subject, { props: { label: "D", ...labels } });
        await fireEvent.input(screen.getByLabelText("Day"), { target: { value: "5" } });
        await fireEvent.input(screen.getByLabelText("Month"), { target: { value: "9" } });
        const year = screen.getByLabelText("Year") as HTMLInputElement;
        expect(year.value).toBe("");
        await fireEvent.input(year, { target: { value: "1990" } });
        expect((screen.getByLabelText("Day") as HTMLInputElement).value).toBe("5");
    });

    test("links the description and the error from the fieldset, and marks the parts invalid", () => {
        const { container } = render(Subject, {
            props: {
                label: "D",
                ...labels,
                description: "For example, 27 3 2007",
                error: "Enter a real date",
            },
        });
        const ids = container
            .querySelector("fieldset")!
            .getAttribute("aria-describedby")!
            .split(" ");
        expect(ids.map((id) => document.getElementById(id)?.textContent)).toEqual([
            "For example, 27 3 2007",
            "Enter a real date",
        ]);
        expect(screen.getByRole("alert").textContent).toBe("Enter a real date");
        expect(screen.getByLabelText("Day").getAttribute("aria-invalid")).toBe("true");
    });

    test("autocomplete bday marks the parts for a date of birth", () => {
        render(Subject, { props: { label: "D", ...labels, autocomplete: "bday" } });
        expect(screen.getByLabelText("Month").getAttribute("autocomplete")).toBe("bday-month");
    });

    test("supports required and disabled", () => {
        const { container } = render(Subject, {
            props: { label: "D", ...labels, required: true, disabled: true },
        });
        expect(screen.getByLabelText("Year").hasAttribute("required")).toBe(true);
        expect((container.querySelector("fieldset") as HTMLFieldSetElement).disabled).toBe(true);
    });

    test("passes through attributes", () => {
        render(Subject, { props: { label: "D", ...labels, "data-testid": "df" } });
        expect(screen.getByTestId("df").tagName).toBe("FIELDSET");
    });

    test("precision month asks for month and year only, and its value has no invented day", async () => {
        const { container } = render(Host, {
            props: { monthLabel: "Month", yearLabel: "Year", precision: "month" },
        });
        expect(screen.queryByLabelText("Day")).toBeNull();
        expect(container.querySelector("fieldset")!.getAttribute("data-precision")).toBe("month");
        await fireEvent.input(screen.getByLabelText("Month"), { target: { value: "3" } });
        await fireEvent.input(screen.getByLabelText("Year"), { target: { value: "2019" } });
        expect(screen.getByTestId("value").textContent).toBe("2019-03");
    });

    test("precision year asks for the year alone", async () => {
        render(Host, { props: { yearLabel: "Year", precision: "year" } });
        expect(screen.queryByLabelText("Day")).toBeNull();
        expect(screen.queryByLabelText("Month")).toBeNull();
        await fireEvent.input(screen.getByLabelText("Year"), { target: { value: "2019" } });
        expect(screen.getByTestId("value").textContent).toBe("2019");
    });

    test("a partial value fills the parts of its precision, and a value of another precision fills none", () => {
        const { unmount } = render(Subject, {
            props: { label: "D", ...labels, precision: "month", value: "2019-03" },
        });
        expect((screen.getByLabelText("Month") as HTMLInputElement).value).toBe("03");
        expect((screen.getByLabelText("Year") as HTMLInputElement).value).toBe("2019");
        unmount();
        render(Subject, {
            props: { label: "D", ...labels, precision: "month", value: "2019-03-14" },
        });
        expect((screen.getByLabelText("Year") as HTMLInputElement).value).toBe("");
    });

    test("precision day is the default, with no data-precision", async () => {
        const { container } = render(Host, { props: labels });
        expect(container.querySelector("fieldset")!.hasAttribute("data-precision")).toBe(false);
        await fireEvent.input(screen.getByLabelText("Day"), { target: { value: "4" } });
        await fireEvent.input(screen.getByLabelText("Month"), { target: { value: "3" } });
        await fireEvent.input(screen.getByLabelText("Year"), { target: { value: "2019" } });
        expect(screen.getByTestId("value").textContent).toBe("2019-03-04");
    });

    test("precision year fills the year part from a year-only value", () => {
        render(Subject, {
            props: { label: "D", ...labels, precision: "year", value: "2019" },
        });
        expect((screen.getByLabelText("Year") as HTMLInputElement).value).toBe("2019");
    });

    test("falls back safely for unknown precision, unknown order, and empty value", () => {
        const { container } = render(Subject, {
            props: {
                label: "D",
                ...labels,
                precision: "unknown" as any,
                order: "unknown" as any,
                value: null as any,
            },
        });
        const classes = [...container.querySelectorAll("input")].map((input) => input.className);
        expect(classes).toEqual(["date-field-year", "date-field-month", "date-field-day"]);
        expect((screen.getByLabelText("Year") as HTMLInputElement).value).toBe("");
    });
});

test.each([false, true])(
    "the first edit after reset uses the correct year and survives the timer (cancelled=%s)",
    async (cancelled) => {
        const form = document.createElement("form");
        form.id = "booking";
        document.body.append(form);
        try {
            const { container } = render(Host, {
                props: {
                    ...labels,
                    order: "dmy",
                    name: "start",
                    form: form.id,
                    value: "2024-02-29",
                },
            });
            const read = () => screen.getByTestId("value").textContent;
            const field = (part: string) =>
                container.querySelector<HTMLInputElement>(".date-field-" + part)!;
            const edit = async (part: string, value: string) => {
                await fireEvent.input(field(part), { target: { value } });
            };
            await edit("year", "1999");
            expect(read()).toBe("1999-02-29");
            if (cancelled)
                form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
            form.reset();
            const year = cancelled ? "1999" : "2024";
            await edit("month", "3");
            expect(read()).toBe(year + "-03-29");
            await edit("day", "7");
            await new Promise((resolve) => setTimeout(resolve, 0));

            expect(read()).toBe(year + "-03-07");
            expect(Object.fromEntries(new FormData(form))).toEqual({
                "start-year": year,
                "start-month": "3",
                "start-day": "7",
            });
            await edit("year", "10000");
            expect(read()).toBe("");
            await edit("year", "9");
            expect(read()).toBe("0009-03-07");
        } finally {
            form.remove();
        }
    },
);
