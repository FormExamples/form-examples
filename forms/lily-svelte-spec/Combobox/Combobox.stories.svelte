<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import Combobox from "./Combobox.svelte";

    const { Story } = defineMeta({
        title: "Headless/Combobox",
        component: Combobox,
    });
</script>

<script lang="ts">
    const heading = $props.id();
    const hint = heading + "-hint";
    const error = heading + "-error";
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const form = canvas.getByRole("form", { name: "Preferences" });
        if (!(form instanceof HTMLFormElement)) throw new Error("Missing preferences form");
        const input = canvas.getByRole("combobox", { name: "Fruit" });
        await userEvent.click(input);
        await userEvent.keyboard("{ArrowDown}{End}{Enter}");
        await expect(new FormData(form).get("fruit")).toBe("pear");
        await userEvent.type(input, "s");
        await expect(new FormData(form).get("fruit")).toBe("");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await waitFor(() => expect(new FormData(form).get("fruit")).toBe("apple"));
        await expect(input).toHaveValue("Apple");
        await expect(input).toHaveAttribute("aria-expanded", "false");
    }}
>
    <form aria-label="Preferences">
        <Combobox
            label="Fruit"
            name="fruit"
            value="Apple"
            selected="apple"
            ><div
                role="option"
                aria-selected="false"
                data-value="apple"
            >
                Apple
            </div>
            <div
                role="option"
                aria-selected="false"
                data-value="pear"
            >
                Pear
            </div></Combobox
        >
        <button type="reset">Reset</button>
    </form>
</Story>

<Story
    name="No results"
    asChild
    play={async ({ canvas, userEvent }) => {
        const field = canvas.getByRole("combobox", { name: "Destination" });
        await expect(field).toHaveAccessibleDescription("Search by city. Choose a listed city.");
        await expect(field).toHaveAttribute("aria-invalid", "true");
        await userEvent.type(field, "zz");
        await expect(canvas.getByRole("listbox", { name: "Destination" })).toBeVisible();
        await waitFor(() =>
            expect(canvas.getByRole("status")).toHaveTextContent("No matching cities"),
        );
        await userEvent.keyboard("{Escape}");
        await expect(field).toHaveAttribute("aria-expanded", "false");
        await expect(canvas.getByRole("status")).toHaveTextContent(/^$/);
    }}
>
    <p id={heading}>Destination</p>
    <p id={hint}>Search by city.</p>
    <p id={error}>Choose a listed city.</p>
    <Combobox
        aria-labelledby={heading}
        describedBy={hint}
        aria-describedby={hint + " " + error}
        aria-invalid="true"
        resultCount={0}
        noResultsLabel="No matching cities"
        statusDelay={50}
    >
        {#snippet children()}{/snippet}
    </Combobox>
</Story>
