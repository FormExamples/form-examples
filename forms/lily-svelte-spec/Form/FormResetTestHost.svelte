<script lang="ts">
    import CheckboxInput from "../CheckboxInput/CheckboxInput.svelte";
    import MultiSelect from "../MultiSelect/MultiSelect.svelte";
    import Select from "../Select/Select.svelte";
    import TextInput from "../TextInput/TextInput.svelte";

    let { owner }: { owner: string } = $props();
    let title = $state("Initial");
    let checked = $state(true);
    let paper = $state("a4");
    let colours = $state(["blue", "gold"]);
    const summary = $derived([title, checked, paper, colours.join(",")].join(" / "));
</script>

<TextInput
    form={owner}
    label="Title"
    bind:value={title}
/>
<CheckboxInput
    form={owner}
    label="Print"
    bind:checked
/>
<Select
    form={owner}
    label="Paper"
    bind:value={paper}
>
    <option value="letter">Letter</option>
    <option value="a4">A4</option>
</Select>
<MultiSelect
    form={owner}
    label="Colours"
    bind:value={colours}
>
    <option value="blue">Blue</option>
    <option value="gold">Gold</option>
</MultiSelect>
<output>{summary}</output>
