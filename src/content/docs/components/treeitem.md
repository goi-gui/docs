---
title: "TreeItem"
---

One row of a [TreeView](/components/treeview/): an expanding arrow when it has
nested items, a leading icon or body, a label, a trailing icon or body, and its
children below it.

[All components](/components/)

<p align="center">
  <img src="/img/components/treeitem-light.png" alt="TreeItem in light mode" style="max-width:45%; height:auto; margin:0 1%;" />
  <img src="/img/components/treeitem-dark.png" alt="TreeItem in dark mode" style="max-width:45%; height:auto; margin:0 1%;" />
</p>

## In a .goi file

```goi
TreeView {
	TreeItem {
		label:       "Documents"
		expanded:    true
		leadingIcon: folder
		trailingIcon: more_vert

		TreeItem {
			label: "Report.pdf"
		}
	}
}
```

## Leading and trailing bodies

The icon properties take a Material Symbols name. For anything else — an
avatar, a badge, a switch — the `$leading` and `$trailing` slots take any
element and layout centres it in the 40dp square the icon would use:

```goi
TreeItem {
	label: "Shared"

	$leading {
		Rectangle {
			width:  24
			height: 24
			radius: 12
			background: theme.tertiaryContainer
		}
	}

	$trailing {
		Switch {
			checked: true
		}
	}
}
```

An explicit `leadingIcon` or `trailingIcon` wins over the matching slot, so one
design can take either without a condition.

## Properties

| Property | Type | Notes |
|---|---|---|
| `label` | string | the row text |
| `leadingIcon` | string | leading Material Symbols ligature; wins over `$leading` |
| `trailingIcon` | string | trailing Material Symbols ligature; wins over `$trailing` |
| `filledIcon` | bool | draws every icon of the element in the filled Material Symbols instance |
| `filledLeadingIcon` | bool | fills only the leading icon |
| `filledTrailingIcon` | bool | fills only the trailing icon |
| `leadingIconColor` | color | the leading icon's colour; unset follows `onSurfaceVariant` |
| `trailingIconColor` | color | the trailing icon's colour; unset follows `onSurfaceVariant` |
| `labelColor` | color | the label's colour; unset follows `onSurface` |
| `disabled` | bool | dims the row and blocks input |
| `selected` | bool | fills the row with `secondaryContainer` |
| `expanded` | bool | whether the nested items show; `false` by default |

Every element also accepts the [common properties](/guide/common-properties/).

## Behaviour

A press in the arrow area (the first 36dp of the header) opens or closes the
row and fires `onToggle`; it does not change the selection. A press anywhere
else in the header selects the row: it clears the previous selection under the
same `TreeView` and fires `onClick`. A press in the body belongs to the body,
so a button in a slot or a nested row keeps its own click.

The header is 40dp tall, and the nested rows start under it, indented 24dp.

## Events

| Event | Payload | Notes |
|---|---|---|
| `onClick` | `click` | the row was pressed outside the arrow |
| `onToggle` | `bool` | the arrow was pressed; the payload is the new state |

## From Go

```go
item := w.MustByID[*ui.TreeItem]("documents")
item.Expanded.Set(true)
item.Selected.Set(true)
item.OnToggle(func(open bool) {
	log.Print("documents: ", open)
})
```
