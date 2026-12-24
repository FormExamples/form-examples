<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import BarChart from "./BarChart.svelte";
    const { Story } = defineMeta({ title: "Headless/BarChart", component: BarChart });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas }) => {
        const chart = canvas.getByRole("img", { name: "Friday had the most library visits" });
        const values = canvas.getByRole("table", { name: "Library visits" });
        await expect(chart).not.toContainElement(values);
        await expect(canvas.getByRole("figure")).toContainElement(values);
        await expect(canvas.getByRole("cell", { name: "20" })).toBeVisible();
    }}
>
    <BarChart label="Friday had the most library visits">
        <svg
            width="220"
            height="68"
            viewBox="0 0 220 68"
            aria-hidden="true"
            ><g fill="currentColor"
                ><rect
                    x="0"
                    y="4"
                    width="120"
                    height="14"
                /><rect
                    x="0"
                    y="26"
                    width="80"
                    height="14"
                /><rect
                    x="0"
                    y="48"
                    width="200"
                    height="14"
                /></g
            ></svg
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
    </BarChart>
</Story>
