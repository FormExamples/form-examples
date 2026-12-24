<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import RadioInput from "./RadioInput.svelte";

    import RadioGroup from "../RadioGroup/RadioGroup.svelte";
    const { Story } = defineMeta({
        title: "Headless/RadioInput",
        component: RadioInput,
    });
</script>

<script lang="ts">
    const options = [
        { value: "standard", label: "Standard" },
        { value: "express", label: "Express" },
        { value: "overnight", label: "Overnight" },
    ];
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const initial = canvas.getByRole("radio", { name: "Express" });
        const other = canvas.getByRole("radio", { name: "Standard" });
        await expect(initial).toHaveAttribute("type", "radio");
        await expect(initial).toBeChecked();
        await userEvent.click(other);
        await expect(initial).not.toBeChecked();
        await expect(other).toBeChecked();
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await expect(initial).toBeChecked();
        await expect(other).not.toBeChecked();
    }}
>
    <form>
        <RadioGroup>
            <legend>Shipping speed</legend>
            {#each options as option (option.value)}
                <label>
                    <RadioInput
                        name="shipping"
                        value={option.value}
                        checked={option.value === "express"}
                    />
                    {option.label}
                </label>
            {/each}
        </RadioGroup>
        <button type="reset">Reset</button>
    </form>
</Story>
