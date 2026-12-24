<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import BodyMap from "./BodyMap.svelte";
    const { Story } = defineMeta({
        title: "Headless/BodyMap",
        component: BodyMap,
    });
</script>

<script lang="ts">
    const formId = $props.id();
    let selected = $state(["chest"]);
    let disabled = $state(false);
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const chest = canvas.getByRole("checkbox", { name: "Chest" });
        const head = canvas.getByRole("checkbox", { name: "Head" });
        const shape = canvas.getByTestId("head");
        await userEvent.click(shape);
        await expect(head).toBeChecked();
        chest.focus();
        await userEvent.keyboard("[Space]");
        await expect(chest).not.toBeChecked();
        const reset = canvas.getByRole("button", { name: "Reset" });
        await expect(head.form).toBe(reset.form);
        await expect(new FormData(reset.form).getAll("region")).toEqual(["head"]);
        await userEvent.click(reset);
        await waitFor(() => expect(shape).not.toHaveAttribute("data-selected"));
        await expect(chest).toBeChecked();
        await userEvent.click(canvas.getByRole("checkbox", { name: "Read only" }));
        await userEvent.click(shape);
        await expect(head).not.toBeChecked();
    }}
>
    <label
        ><input
            type="checkbox"
            bind:checked={disabled}
        />Read only</label
    >
    <BodyMap
        form={formId}
        label="Where is the pain?"
        name="region"
        regions={[
            { id: "head", label: "Head" },
            { id: "chest", label: "Chest" },
            { id: "abdomen", label: "Abdomen" },
        ]}
        bind:selected
        {disabled}
    >
        <svg
            viewBox="0 0 40 80"
            width="80"
            height="160"
        >
            <circle
                data-region="head"
                data-testid="head"
                cx="20"
                cy="10"
                r="8"
                fill="transparent"
                stroke="currentColor"
            />
            <rect
                data-region="chest"
                x="10"
                y="20"
                width="20"
                height="20"
                fill="transparent"
                stroke="currentColor"
            />
            <rect
                data-region="abdomen"
                x="10"
                y="42"
                width="20"
                height="20"
                fill="transparent"
                stroke="currentColor"
            />
        </svg>
    </BodyMap>
    <form id={formId}>
        <button type="reset">Reset</button>
    </form>
</Story>
