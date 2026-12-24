<script
    module
    lang="ts"
>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import { expect, waitFor } from "storybook/test";
    import MentionsInput from "./MentionsInput.svelte";

    const { Story } = defineMeta({
        title: "Headless/MentionsInput",
        component: MentionsInput,
    });
</script>

<script lang="ts">
    const hint = $props.id();
    let draft = $state("Hi ");
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    args={{ label: "Comment", placeholder: "Type @ to mention", triggerChar: "@", expanded: false }}
>
    <ul
        role="listbox"
        aria-label="People"
    >
        <li
            role="option"
            data-value="alice"
            aria-selected="false"
        >
            @alice
        </li>
    </ul>
</Story>

<Story
    name="Insert a mention"
    asChild
    play={async ({ canvas, userEvent }) => {
        const input = canvas.getByRole("combobox", { name: "Comment" });
        await expect(input).toHaveAccessibleDescription("Type @ to mention a contributor.");
        await userEvent.type(input, "@a");
        await userEvent.keyboard("{ArrowDown}");
        await expect(input).toHaveAttribute("aria-activedescendant", canvas.getByRole("option").id);
        await userEvent.keyboard("{Enter}");
        await expect(input).toHaveValue("Hi @alice ");
        await expect(canvas.getByRole("status")).toHaveTextContent("Hi @alice");
        await expect(input).toHaveFocus();
        await expect(input).toHaveAttribute("aria-expanded", "false");
        await expect(input).not.toHaveAttribute("aria-activedescendant");
    }}
>
    <p id={hint}>Type @ to mention a contributor.</p>
    <MentionsInput
        aria-describedby={hint}
        aria-label="Comment"
        bind:value={draft}
    >
        <ul
            role="listbox"
            aria-label="People"
        >
            <li
                role="option"
                data-value="alice"
                aria-selected="false"
            >
                Alice
            </li>
        </ul>
    </MentionsInput>
    <output>{draft}</output>
</Story>

<Story
    name="Reset a draft"
    asChild
    play={async ({ canvas, userEvent }) => {
        const input = canvas.getByRole("combobox", { name: "Message" });
        await userEvent.type(input, "@a");
        await userEvent.keyboard("{ArrowDown}");
        await expect(input).toHaveAttribute("aria-activedescendant", canvas.getByRole("option").id);
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await waitFor(() => expect(input).toHaveValue("Hello "));
        await expect(input).toHaveAttribute("aria-expanded", "false");
        await expect(input).not.toHaveAttribute("aria-activedescendant");
    }}
>
    <form>
        <MentionsInput
            label="Message"
            value="Hello "
        >
            <ul
                role="listbox"
                aria-label="People"
            >
                <li
                    role="option"
                    data-value="alice"
                    aria-selected="false"
                >
                    Alice
                </li>
            </ul>
        </MentionsInput>
        <button type="reset">Reset</button>
    </form>
</Story>
