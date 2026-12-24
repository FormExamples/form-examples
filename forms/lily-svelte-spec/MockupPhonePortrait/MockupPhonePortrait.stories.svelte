<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import MockupPhonePortrait from "./MockupPhonePortrait.svelte";
    const { Story } = defineMeta({
        title: "Headless/MockupPhonePortrait",
        component: MockupPhonePortrait,
    });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas }) => {
        await expect(
            canvas.getByRole("img", { name: "Booking confirmed for Friday" }),
        ).toHaveTextContent("Booking confirmed for Friday");
    }}
>
    <MockupPhonePortrait label="Booking confirmed for Friday"
        ><span>Booking confirmed for Friday</span></MockupPhonePortrait
    >
</Story>
