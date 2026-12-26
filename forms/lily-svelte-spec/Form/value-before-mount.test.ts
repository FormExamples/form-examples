// Svelte can report a field's value while the component is still mounting, before the element is bound:
// a range input always has a value, and a reader can type into server-rendered HTML before the script arrives.
import { render } from "@testing-library/svelte";
import { hydrate, tick, unmount, type Component } from "svelte";
import { fromStore, writable } from "svelte/store";
import { afterEach, expect, test, vi } from "vitest";

import AccordionCheckbox from "../AccordionCheckbox/AccordionCheckbox.svelte";
import AngleSliderRangeInput from "../AngleSliderRangeInput/AngleSliderRangeInput.svelte";
import Autosuggest from "../Autosuggest/Autosuggest.svelte";
import ChatComposer from "../ChatComposer/ChatComposer.svelte";
import CheckListItem from "../CheckListItem/CheckListItem.svelte";
import Combobox from "../Combobox/Combobox.svelte";
import Command from "../Command/Command.svelte";
import DateTimeNowInput from "../DateTimeNowInput/DateTimeNowInput.svelte";
import InputWithMask from "../InputWithMask/InputWithMask.svelte";
import MentionsInput from "../MentionsInput/MentionsInput.svelte";
import RangeInput from "../RangeInput/RangeInput.svelte";
import Slider from "../Slider/Slider.svelte";
import TagInputDiv from "../TagInputDiv/TagInputDiv.svelte";
import TaskListItem from "../TaskListItem/TaskListItem.svelte";
import TextAreaInputWithCharacterCounter from "../TextAreaInputWithCharacterCounter/TextAreaInputWithCharacterCounter.svelte";
import TextInputWithSearch from "../TextInputWithSearch/TextInputWithSearch.svelte";

afterEach(() => document.body.replaceChildren());

/** Props whose `value` is bound to `bound.value`. */
const bind = (bound: { value: unknown }, props: Record<string, unknown> = {}) => ({
    label: "Field",
    ...props,
    get value() {
        return bound.value;
    },
    set value(next) {
        bound.value = next;
    },
});

test.each([
    ["RangeInput", RangeInput],
    ["Slider", Slider],
    ["AngleSliderRangeInput", AngleSliderRangeInput],
])("%s with no value takes the one the browser gives it", (_name, component) => {
    const bound = { value: null as unknown };
    const { container } = render(component as unknown as Component, { props: bind(bound) });
    expect(bound.value).toBe(container.querySelector("input")!.valueAsNumber);
});

// What `render` from svelte/server gives for each, with a label and an empty value.
const server = {
    Autosuggest: `<!--[--><!--$s1--><div class="autosuggest"><input class="autosuggest-input" type="text" role="combobox" autocomplete="off" aria-label="Field" aria-autocomplete="list" aria-expanded="false" aria-controls="autosuggest-list-s1" value=""/> <ul class="autosuggest-list" role="listbox" id="autosuggest-list-s1" aria-label="Field" hidden=""><!--[--><!--]--></ul></div><!--]-->`,
    Combobox: `<!--[--><!--$s1--><div class="combobox"><input type="text" role="combobox" aria-label="Field" aria-expanded="false" aria-controls="combobox-listbox-s1" aria-autocomplete="list" value=""/> <!--[-1--><!--]--> <div role="listbox" popover="manual" id="combobox-listbox-s1" aria-label="Field"><!----></div> <!--[-1--><!--]--></div><!--]-->`,
    Command: `<!--[--><!--$s1--><div class="command" role="search" aria-label="Field"><input type="search" aria-controls="command-list-s1" value="" aria-label="Field" autocomplete="off"/> <div id="command-list-s1" role="listbox" aria-label="Field"><!----></div></div><!--]-->`,
    MentionsInput: `<!--[--><!--$s1--><div class="mentions-input" data-trigger-char="@"><input class="mentions-input-control" type="text" role="combobox" aria-label="Field" aria-haspopup="listbox" aria-controls="s1-suggestions" aria-expanded="false" aria-autocomplete="list" value=""/> <div class="mentions-input-suggestions" id="s1-suggestions" popover="manual"><!--[-1--><!--]--></div></div><!--]-->`,
};

test.each([
    ["Autosuggest", Autosuggest, server.Autosuggest],
    ["Combobox", Combobox, server.Combobox],
    ["Command", Command, server.Command],
    ["MentionsInput", MentionsInput, server.MentionsInput],
])("%s keeps text typed before its script arrived", (_name, component, html) => {
    const warn = vi.spyOn(console, "warn").mockReturnValue();
    const target = document.body.appendChild(document.createElement("div"));
    target.innerHTML = html;
    const input = target.querySelector("input")!;
    input.value = "asp";
    const bound = { value: "" as unknown };
    const app = hydrate(component as unknown as Component, { target, props: bind(bound) });
    // The same element, and no warning: Svelte took over the server's markup.
    expect(target.querySelector("input")).toBe(input);
    expect(warn).not.toHaveBeenCalled();
    expect(bound.value).toBe("asp");
    void unmount(app);
    warn.mockRestore();
});

test("AccordionCheckbox preserves a toggle made before hydration and keeps the original reset default", async () => {
    const target = document.body.appendChild(document.createElement("form"));
    target.innerHTML = `<!--[--><!--$s1--><div class="accordion-checkbox"><input type="checkbox" class="accordion-checkbox-input" id="accordion-checkbox-s1-checkbox" aria-controls="accordion-checkbox-s1-panel" aria-expanded="false"/> <label class="accordion-checkbox-label" for="accordion-checkbox-s1-checkbox">Show</label> <div class="accordion-checkbox-panel" id="accordion-checkbox-s1-panel" role="region" aria-labelledby="accordion-checkbox-s1-checkbox" hidden=""><!----></div></div><!--]-->`;
    const input = target.querySelector("input")!;
    input.click();
    const app = hydrate(AccordionCheckbox as unknown as Component, {
        target,
        props: { label: "Show" },
    });
    try {
        await tick();
        expect(target.querySelector("input")).toBe(input);
        expect(input.checked).toBe(true);
        expect(input.getAttribute("aria-expanded")).toBe("true");
        target.reset();
        await new Promise((resolve) => setTimeout(resolve, 5));
        expect(input.checked).toBe(false);
        expect(input.getAttribute("aria-expanded")).toBe("false");
    } finally {
        await unmount(app);
    }
});

test("ChatComposer hydrates the live multiline draft and preserves its reset value", async () => {
    const target = document.body.appendChild(document.createElement("div"));
    target.innerHTML =
        '<!--[--><form class="chat-composer"><!----> <textarea class="chat-composer-input" aria-label="Message" rows="1">Original</textarea> <button class="chat-composer-button" type="submit" data-state="send"><span class="chat-composer-button-label">Send</span></button></form><!--]-->';
    const field = target.querySelector("textarea")!;
    field.value = "Line one\nLine two";
    const app = hydrate(ChatComposer, {
        target,
        props: { label: "Message", sendLabel: "Send", stopLabel: "Stop", value: "Original" },
    });
    try {
        await tick();
        expect(target.querySelector("textarea")).toBe(field);
        expect(field.value).toBe("Line one\nLine two");
        expect(field.rows).toBe(2);
        field.form!.reset();
        await tick();
        expect(field.value).toBe("Original");
        expect(field.rows).toBe(1);
    } finally {
        await unmount(app);
    }
});

// Native defaults must survive hydration even when the user has already
// edited the server markup. Exercise the bound props as well as the DOM.
const editedControls: {
    name: string;
    component: unknown;
    html: string;
    props?: Record<string, unknown>;
    edits: [string, string | boolean][];
}[] = [
    {
        name: "CheckListItem",
        component: CheckListItem,
        html: '<!--[--><!--$s1--><li class="check-list-item"><label><input type="checkbox"/> <!----></label> <!--[-1--><!--]--></li><!--]-->',
        edits: [["checked", true]],
    },
    {
        name: "TaskListItem",
        component: TaskListItem,
        html: '<!--[--><li class="task-list-item" data-checked="false"><label><input type="checkbox"/> </label></li><!--]-->',
        edits: [["checked", true]],
    },
    {
        name: "TextInputWithSearch",
        component: TextInputWithSearch,
        html: '<!--[--><div class="text-input-with-search" role="search"><input type="text" value=""/> <button type="button"></button></div><!--]-->',
        edits: [["value", "search"]],
    },
    {
        name: "TextAreaInputWithCharacterCounter",
        component: TextAreaInputWithCharacterCounter,
        props: { maxLength: 20, announceDelay: 0 },
        html: '<!--[--><!--$s1--><div class="text-area-input-with-character-counter"><textarea aria-describedby="counter-s1" maxlength="20"></textarea> <span id="counter-s1"><span aria-hidden="true">0 / 20</span> <span class="screen-reader-span" role="status">0 / 20</span></span></div><!--]-->',
        edits: [["value", "some text"]],
    },
    {
        name: "InputWithMask",
        component: InputWithMask,
        html: '<!--[--><div class="input-with-mask"><span class="input-with-mask-display" aria-hidden="true"></span> <input class="input-with-mask-control" type="text" value=""/></div><!--]-->',
        edits: [["value", "123"]],
    },
    {
        name: "DateTimeNowInput",
        component: DateTimeNowInput,
        html: '<!--[--><div class="date-time-now-input" role="group"><input type="date" value=""/> <input type="time" value=""/> <button type="button"></button></div><!--]-->',
        edits: [
            ["dateValue", "2026-02-20"],
            ["timeValue", "09:34"],
        ],
    },
    {
        name: "TagInputDiv",
        component: TagInputDiv,
        html: '<!--[--><div class="tag-input-div" role="group"><!----> <input value="" class="tag-input-div-field" type="text"/></div><!--]-->',
        edits: [["value", "tag"]],
    },
];

test.each(editedControls)(
    "$name preserves edits before hydration and immediately after reset",
    async ({ component, html, edits, props: extra }) => {
        const target = document.body.appendChild(document.createElement("form"));
        target.innerHTML = html;
        const controls = () =>
            Array.from(target.querySelectorAll<HTMLInputElement>("input, textarea"));
        const fields = controls();
        const bound: Record<string, { current: string | boolean }> = {};
        const props = { label: "Field", ...extra };
        function edit() {
            edits.forEach(([, next], index) => {
                const field = fields[index];
                if (typeof next === "boolean") field.click();
                else {
                    field.value = next;
                    field.dispatchEvent(new Event("input", { bubbles: true }));
                }
            });
        }
        for (const [prop, next] of edits) {
            bound[prop] = fromStore(
                writable<string | boolean>(typeof next === "boolean" ? false : ""),
            );
            Object.defineProperty(props, prop, {
                enumerable: true,
                get: () => bound[prop].current,
                set: (next) => (bound[prop].current = next),
            });
        }
        function check(edited: boolean) {
            if (component === TextAreaInputWithCharacterCounter) {
                expect(target.querySelector('[role="status"]')!.textContent).toBe(
                    edited ? "9 / 20" : "0 / 20",
                );
            }
            edits.forEach(([prop, next], index) => {
                const field = fields[index];
                const checkbox = typeof next === "boolean";
                const expected = edited ? next : checkbox ? false : "";
                expect(controls()[index]).toBe(field);
                expect(checkbox ? field.checked : field.value).toBe(expected);
                expect(bound[prop].current).toBe(expected);
            });
        }
        edit();
        const app = hydrate(component as Component, { target, props });
        try {
            await tick();
            check(true);
            target.reset();
            await tick();
            check(false);
            target.reset();
            edit();
            await tick();
            check(true);
        } finally {
            await unmount(app);
        }
    },
);
