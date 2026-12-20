<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import WheelPicker from "./WheelPicker.svelte";
    const { Story } = defineMeta({
        title: "Headless/WheelPicker",
        component: WheelPicker,
    });
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const form = canvas.getByRole("form", { name: "Preferences" });
        if (!(form instanceof HTMLFormElement)) throw new Error("Missing preferences form");
        const list = canvas.getByRole("listbox", { name: "Month" });
        await userEvent.click(list);
        await userEvent.keyboard("{End}");
        await expect(new FormData(form).get("month")).toBe("3");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await waitFor(() =>
            expect(canvas.getByRole("option", { selected: true })).toHaveTextContent("February"),
        );
        await expect(new FormData(form).get("month")).toBe("2");
    }}
>
    <form aria-label="Preferences">
        <WheelPicker
            label="Month"
            name="month"
            value="2"
            options={[
                { value: "1", label: "January" },
                { value: "2", label: "February" },
                { value: "3", label: "March" },
            ]}
        />
        <button type="reset">Reset</button>
    </form>
</Story>

<Story
    name="Start a new search"
    asChild
    play={async ({ canvas, userEvent }) => {
        const list = canvas.getByRole("listbox", { name: "City" });
        list.focus();
        await userEvent.keyboard("b");
        await expect(canvas.getByRole("option", { name: "Bath" })).toHaveAttribute(
            "aria-selected",
            "true",
        );
        await userEvent.tab();
        await expect(canvas.getByRole("button", { name: "Continue" })).toHaveFocus();
        await userEvent.tab({ shift: true });
        await userEvent.keyboard("c");
        await expect(canvas.getByRole("option", { name: "Cardiff" })).toHaveAttribute(
            "aria-selected",
            "true",
        );
    }}
>
    <div>
        <WheelPicker
            label="City"
            value="a"
            options={[
                { value: "a", label: "Aberdeen" },
                { value: "b", label: "Bath" },
                { value: "c", label: "Cardiff" },
            ]}
        />
        <button type="button">Continue</button>
    </div>
</Story>
