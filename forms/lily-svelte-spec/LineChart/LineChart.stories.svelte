<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import LineChart from "./LineChart.svelte";
    const { Story } = defineMeta({ title: "Headless/LineChart", component: LineChart });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas }) => {
        const chart = canvas.getByRole("img", {
            name: "Library visits fell on Wednesday and rose on Friday",
        });
        const values = canvas.getByRole("table", { name: "Library visits" });
        await expect(chart).not.toContainElement(values);
        await expect(canvas.getByRole("figure")).toContainElement(values);
        await expect(canvas.getByRole("cell", { name: "20" })).toBeVisible();
    }}
>
    <LineChart label="Library visits fell on Wednesday and rose on Friday">
        <svg
            width="220"
            height="68"
            viewBox="0 0 220 68"
            aria-hidden="true"
            ><polyline
                points="10,34 110,44 210,14"
                fill="none"
                stroke="currentColor"
                stroke-width="3"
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
    </LineChart>
</Story>
