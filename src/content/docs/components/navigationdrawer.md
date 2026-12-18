---
title: "NavigationDrawer"
---

A modal drawer that lists the same destinations as the rail and bar.

[All components](/components/)

<div class="goi-demo" style="height: 420px">
  <iframe src="/wasm/components/index.html?component=navigationdrawer" title="NavigationDrawer live example" loading="lazy"></iframe>
</div>

## In a `.goi` file

```goi
NavigationDrawer {
	label: "Categories"

	NavigationItem {
		label:    "Home"
		leadingIcon:     home
		selected: true
	}

	NavigationItem {
		label: "Search"
		leadingIcon:  search
	}
}
```

## Properties

| Property | Type | Notes |
|---|---|---|
| `label` | string | the main text |
| `animation` | enum | `slide` (default), `fade`, `none`; how the selected indicator moves |

`animation` controls the band behind the selected destination. `slide` moves it from the old item to the new one, `fade` crossfades the two, and `none` changes it at once. The label scrolls with the items, and the indicator follows the item when the drawer moves inside a `DrawerWrapper`.

This is a container: `spacing` and its alias `gap`, `crossAxisAlign` and `mainAxisAlign` are the shared container properties described on [Common properties](/guide/common-properties/#containers-and-spacing).

## From Go

```go
drawer := w.MustByID[*ui.NavigationDrawer]("drawer")
drawer.OnClick(func(ui.ClickEvent) { closeDrawer() })
```

Every element also accepts the [common properties](/guide/common-properties/).
