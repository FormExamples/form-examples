<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import AreaChart from "./AreaChart.svelte";
    const { Story } = defineMeta({ title: "Headless/AreaChart", component: AreaChart });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas }) => {
        const chart = canvas.getByRole("img", { name: "Library visits rose from 12 to 20" });
        const values = canvas.getByRole("table", { name: "Library visits" });
        await expect(chart).not.toContainElement(values);
        await expect(canvas.getByRole("figure")).toContainElement(values);
        await expect(canvas.getByRole("cell", { name: "20" })).toBeVisible();
    }}
>
    <AreaChart label="Library visits rose from 12 to 20">
        <svg
            width="220"
            height="68"
            viewBox="0 0 220 68"
            aria-hidden="true"
            ><path
                d="M10 64V34L110 44L210 14V64Z"
                fill="currentColor"
            /></svg
        >
        {#snippet dataTable()}
            <table>
                <caption>Library visits</caption>
                <thead><tr><th scope="col">Day</th><th scope="col">Visits</th></tr></thead>
                <tbody>
                    <tr><th scope="row">Monday</th><td>12</td></tr>
                    <tr><th scope="row">Wednesday</th><td>8</td></tr>
                    <tr><th scope="row">Friday</th><td>20</td></tr>
                </tbody>
            </table>
        {/snippet}
    </AreaChart>
</Story>
