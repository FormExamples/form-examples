# TileMap

Group focusable places with `data-tile`. Include both the place and its value in the accessible name. Use `aria-roledescription` to translate the map description.

```svelte
<script lang="ts">
  import TileMap from "./TileMap.svelte";
  let region = $state("");
  function activate(node: HTMLButtonElement) {
    const choose = () => (region = node.value);
    node.addEventListener("tile-activate", choose);
    return { destroy: () => node.removeEventListener("tile-activate", choose) };
  }
</script>

<TileMap label="Libraries by region">
  <button
    type="button"
    data-tile
    value="North"
    use:activate
    onclick={() => (region = "North")}>North, 12</button
  >
  <button
    type="button"
    data-tile
    value="South"
    use:activate
    onclick={() => (region = "South")}>South, 7</button
  >
</TileMap>
<p role="status">{region}</p>
```

Left and Right move in document order. Up and Down choose the closest horizontal centre in the adjacent row. Navigation skips disabled, hidden and inert tiles and leaves controls in a nested map alone.

Enter and Space dispatch the bubbling `tile-activate` event on the focused tile. Use the same action for pointer clicks. Holding a key does not repeat activation. Prefer native `disabled` on buttons. A focusable tile with `aria-disabled="true"` suppresses keyboard activation, and its click handler must also check availability. Escape blurs the tile. A supplied `onkeydown` handler runs first and can call `preventDefault()` to handle a key itself.

See the [TileMap guide](../../../components/tile-map/index.md) for more examples.

---

Lily™ and Lily Design System™ are trademarks.
