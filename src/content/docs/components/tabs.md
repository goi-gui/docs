---
title: "Tabs"
---

A tab bar that groups `Tab` children.

[All components](/components/)

<div class="goi-demo" style="height: 176px">
  <iframe src="/wasm/components/index.html?component=tabs" title="Tabs live example" loading="lazy"></iframe>
</div>

## In a `.goi` file

```goi
Tabs {
	variant: primary // icons stack over the labels, secondary is the default

	Tab {
		label:       "Flights"
		leadingIcon: flight
		selected:    true
	}

	Tab {
		label:       "Trips"
		leadingIcon: luggage
	}

	Tab {
		label:       "Explore"
		leadingIcon: explore
	}
}

Tabs {
	Tab {
		label:    "Overview"
		selected: true
	}

	Tab {
		label: "Specs"
	}

	Tab {
		label: "Details"
	}
}
```

## Properties

| Property | Type | Notes |
|---|---|---|
| `variant` | enum | `secondary` (default) or `primary`; the indicator and the bar's height |

A `Tab` child has these properties of its own:

| Property | Type | Notes |
|---|---|---|
| `label` | string | the tab's text |
| `leadingIcon` | string | Material Symbols ligature shown above the label |
| `filledIcon` | bool | draws every icon of the element in the filled Material Symbols instance; `false` (default) keeps the outlined one |
| `filledLeadingIcon` | bool | fills the leading icon |
| `disabled` | bool | dims the tab and blocks selection |
| `selected` | bool | marks this tab as the current one; the bar underlines it |

This is a container: `spacing` and its alias `gap`, `crossAxisAlign` and `mainAxisAlign` are the shared container properties described on [Common properties](/guide/common-properties/#containers-and-spacing).

## Primary and secondary

`variant: secondary` (the default) is the shorter bar: the indicator spans the
tab's cell, and a text-only tab sits centred in it. `variant: primary` puts an
icon above its label and draws the indicator under the content, not the cell,
so a row of top-level destinations reads as a group. The primary bar reserves
64dp of height; secondary keeps 48dp. Both take `leadingIcon`, and the selected
tab uses the primary colour.

The bar underlines the child whose own `selected` is true, so a design can open
a page on a given tab. A `Tabs` whose `SelectedIndex` was set from Go still
underlines that child while no tab is marked selected.

## From Go

```go
tabs := w.MustByID[*ui.Tabs]("tabs")
tabs.OnSelect(func(i int) { showPanel(i) })
```

Every element also accepts the [common properties](/guide/common-properties/).
