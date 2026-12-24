# AvatarGroup

A group of avatar components.

## Canonical documentation

See [components/avatar-group/index.md](../../../components/avatar-group/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Usage

Name the group with `label` and each person with `alt`. Supply the translated count in `overflowLabel` when more people are present. A blank value leaves out the count.

```svelte
<script lang="ts">
  import AvatarGroup from "./AvatarGroup.svelte";
  import Avatar from "../Avatar/Avatar.svelte";
  import AvatarText from "../AvatarText/AvatarText.svelte";
</script>

<AvatarGroup
  label="Reviewers"
  overflowLabel="and 2 more"
>
  <Avatar alt="Avery Brown"><AvatarText>AB</AvatarText></Avatar>
  <Avatar alt="Sam Lee"><AvatarText>SL</AvatarText></Avatar>
</AvatarGroup>
```

## Files

- `AvatarGroup.svelte` — Svelte 5 implementation using runes
- `AvatarGroup.test.ts` — vitest + @testing-library/svelte tests
- `AvatarGroup.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
