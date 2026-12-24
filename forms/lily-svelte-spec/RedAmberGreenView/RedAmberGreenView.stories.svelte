<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import RedAmberGreenView from "./RedAmberGreenView.svelte";
    import RedAmberGreenRadioGroup from "../RedAmberGreenRadioGroup/RedAmberGreenRadioGroup.svelte";
    import RedAmberGreenRadioInput from "../RedAmberGreenRadioInput/RedAmberGreenRadioInput.svelte";
    const { Story } = defineMeta({
        title: "Headless/RedAmberGreenView",
        component: RedAmberGreenView,
    });
</script>

<script lang="ts">
    const options = [
        { value: "red", label: "Blocked" },
        { value: "amber", label: "At risk" },
        { value: "green", label: "On track" },
    ];
    let selection = $state<(typeof options)[number]>();
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        await userEvent.click(canvas.getByRole("radio", { name: "At risk" }));
        await expect(canvas.getByRole("status")).toHaveTextContent("At risk");
    }}
>
    <RedAmberGreenRadioGroup>
        <legend>Project status</legend>
        {#each options as option (option.value)}
            <label>
                <RedAmberGreenRadioInput
                    name="status"
                    value={option.value}
                    checked={selection?.value === option.value}
                    onchange={() => (selection = option)}
                />
                {option.label}
            </label>
        {/each}
    </RedAmberGreenRadioGroup>
    <div role="status">
        {#if selection}<p>
                Project status <RedAmberGreenView
                    value={selection.label}
                    data-value={selection.value}
                />
            </p>
        {/if}
    </div>
</Story>
