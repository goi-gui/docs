---
title: "ContextMenu"
---

Content that opens a [Menu](/components/menu/) where the pointer was: a right
press on the desktop, a long press on a touch screen.

[All components](/components/)

<div class="goi-demo" style="height: 220px">
  <iframe src="/wasm/components/index.html?component=contextmenu" title="ContextMenu live example" loading="lazy"></iframe>
</div>

## In a .goi file

```goi
ContextMenu {
	ListItem {
		label:       "Report.pdf"
		leadingIcon: description
	}

	$menu {
		Menu {
			MenuItem {
				label: "Open"
				leadingIcon: open_in_new
			}
			MenuItem {
				label: "Rename"
				leadingIcon: edit
			}
			Divider {}
			MenuItem {
				label: "Delete"
				leadingIcon: delete
			}
		}
	}
}
```

## Behaviour

The wrapper lays its content out like a [Column](/components/column/), and the
menu takes no room in the page. A right press, or a long press that does not
turn into a scroll or a drag, opens the panel at the pointer. A press inside the
panel picks an item; a press on the content closes the menu and still does what
the content says. Escape closes it as well.

The panel stays inside the window: near the bottom edge it opens upwards, and
near a side edge it slides in, so its items stay reachable. The point follows
the content when the page scrolls.

## Properties

| Property | Type | Notes |
|---|---|---|
| `open` | bool | whether the panel is showing; `false` by default |

`ContextMenu` also accepts the layout properties of a [Column](/components/column/):
`spacing`, `gap`, `crossAxisAlign` and `mainAxisAlign`.

Every element also accepts the [common properties](/guide/common-properties/).

## Slots

| Slot | Holds |
|---|---|
| `$menu` | the panel, usually a `Menu` |

## From Go

```go
card := w.MustByID[*ui.ContextMenu]("card")
card.OpenAt(24, 40) // relative to the wrapper's own box
```
