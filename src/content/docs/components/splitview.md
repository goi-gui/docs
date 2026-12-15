---
title: "SplitView"
---

Divides a box between two panes with a divider the pointer can drag. The first
child fills the start pane, the second the end pane; a desktop layout uses it for
a sidebar and a page, an editor and a preview, or a list and its detail.

[All components](/components/)

<p align="center">
  <img src="/img/components/splitview-light.png" alt="SplitView in light mode" style="max-width:45%; height:auto; margin:0 1%;" />
  <img src="/img/components/splitview-dark.png" alt="SplitView in dark mode" style="max-width:45%; height:auto; margin:0 1%;" />
</p>

## In a .goi file

```goi
SplitView {
	ratio:   0.35
	divider: 8
	width:   100%
	height:  360

	Column {
		width:   100%
		height:  100%
		padding: 16
		// the sidebar
	}

	Column {
		width:   100%
		height:  100%
		padding: 16
		// the page
	}
}
```

Both children fill their pane, whatever size they ask for, so a list or a
canvas sits exactly in it. Write exactly two children.

## Properties

| Property | Type | Notes |
|---|---|---|
| `orientation` | enum | `horizontal` (default) splits left and right, `vertical` top and bottom |
| `ratio` | number | the start pane's share of the space, `0.5` by default |
| `divider` | number | the divider's thickness in dp; `8` by default, clamped to 4–24 |
| `min` | number | the smallest size either pane may take; 0 by default |

Every element also accepts the [common properties](/guide/common-properties/).

## Behaviour

A press on the divider starts a drag and every move writes `ratio`; releasing
ends it. The divider carries a grip in its middle so it reads as draggable, and
hovering it shows the horizontal or vertical resize cursor for its orientation.
A `min` keeps either pane from collapsing when the divider is pushed to an edge.

The split view has no size of its own: give it a `height` (horizontal) or a
`width` (vertical), or put it in a flex row or column, so there is space to
divide.

## From Go

```go
split := w.MustByID[*ui.SplitView]("split")
split.Ratio.Set(0.3) // the same value a drag writes
split.Orientation.Set("vertical")
```
