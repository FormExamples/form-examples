<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import Statistic from "./Statistic.svelte";
    const { Story } = defineMeta({ title: "Headless/Statistic", component: Statistic });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas }) => {
        const group = canvas.getByRole("group", { name: "Active users: 1,234" });
        await expect(group).toHaveTextContent("Up 4% since Monday");
        await expect(canvas.getByText("As of 8 April 2026")).toHaveAttribute(
            "datetime",
            "2026-04-08",
        );
    }}
>
    <Statistic
        title="Active users"
        value="1,234"
        change="Up 4% since Monday"
        trend="up"
        asOf="2026-04-08"
        asOfLabel="As of 8 April 2026"
    />
</Story>
