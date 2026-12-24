<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import RedOrangeYellowGreenBlueView from "./RedOrangeYellowGreenBlueView.svelte";
    import RedOrangeYellowGreenBlueRadioGroup from "../RedOrangeYellowGreenBlueRadioGroup/RedOrangeYellowGreenBlueRadioGroup.svelte";
    import RedOrangeYellowGreenBlueRadioInput from "../RedOrangeYellowGreenBlueRadioInput/RedOrangeYellowGreenBlueRadioInput.svelte";
    const { Story } = defineMeta({
        title: "Headless/RedOrangeYellowGreenBlueView",
        component: RedOrangeYellowGreenBlueView,
    });
</script>

<script lang="ts">
    const options = [
        { value: "red", label: "Critical" },
        { value: "orange", label: "High" },
        { value: "yellow", label: "Medium" },
        { value: "green", label: "Low" },
        { value: "blue", label: "Informational" },
    ];
    let selection = $state<(typeof options)[number]>();
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        await userEvent.click(canvas.getByRole("radio", { name: "High" }));
        await expect(canvas.getByRole("status")).toHaveTextContent("High");
    }}
>
    <RedOrangeYellowGreenBlueRadioGroup>
        <legend>Issue priority</legend>
        {#each options as option (option.value)}
            <label>
                <RedOrangeYellowGreenBlueRadioInput
                    name="priority"
                    value={option.value}
                    checked={selection?.value === option.value}
                    onchange={() => (selection = option)}
                />
                {option.label}
            </label>
        {/each}
    </RedOrangeYellowGreenBlueRadioGroup>
    <div role="status">
        {#if selection}<p>
                Priority <RedOrangeYellowGreenBlueView
                    value={selection.label}
                    data-value={selection.value}
                />
            </p>
        {/if}
    </div>
</Story>
