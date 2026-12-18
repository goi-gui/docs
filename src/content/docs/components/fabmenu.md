---
title: "FABMenu"
---

A FAB that expands into a column of actions.

[All components](/components/)

<div class="goi-demo" style="height: 248px">
  <iframe src="/wasm/components/index.html?component=fabmenu" title="FABMenu live example" loading="lazy"></iframe>
</div>

## In a `.goi` file

```goi
FABMenu {
	id:       actions
	icon:     add
	expanded: false

	FAB {
		icon:    edit
		variant: small
	}

	FAB {
		icon:    photo
		variant: small
	}
}
```

## Properties

| Property | Type | Notes |
|---|---|---|
| `icon` | string | leading Material Symbols ligature |
| `filledIcon` | bool | draws every icon of the element in the filled Material Symbols instance; `false` (default) keeps the outlined one |
| `variant` | enum | `primary`, `secondary`, `tertiary` |
| `disabled` | bool | dims the element and blocks input |
| `expanded` | bool | open state (menu, split button) |

While `expanded` is true the FAB sits at the bottom of its own box and the
actions stack above it, right-aligned with a 16dp gap, the last declared action
closest to the FAB. While it is closed the box is just the FAB and the actions
have no bounds at all, so they neither draw nor take a click.

This is a container: `spacing` and its alias `gap`, `crossAxisAlign` and `mainAxisAlign` are the shared container properties described on [Common properties](/guide/common-properties/#containers-and-spacing).

## From Go

```go
menu := w.MustByID[*ui.FABMenu]("actions")
menu.OnClick(func(ui.ClickEvent) {
	menu.Expanded.Set(!menu.Expanded.Get())
})
```

Every element also accepts the [common properties](/guide/common-properties/).
