---
title: "Flex"
---

A container whose axis is a property: `direction: row` lays its children out the
way a `Row` does, `direction: column` the way a `Column` does.

[All components](/components/)

<p align="center">
  <img src="/img/components/flex-light.png" alt="Flex in light mode" style="max-width:45%; height:auto; margin:0 1%;" />
  <img src="/img/components/flex-dark.png" alt="Flex in dark mode" style="max-width:45%; height:auto; margin:0 1%;" />
</p>

## In a `.goi` file

```goi
Flex {
	direction: row
	spacing:   12

	Rectangle { width: 40 height: 40 radius: 8 background: theme.primary }
	Rectangle { width: 40 height: 40 radius: 8 background: theme.secondary }
	Rectangle { width: 40 height: 40 radius: 8 background: theme.tertiary }
}

Flex {
	direction: column
	spacing:   12

	Rectangle { width: 160 height: 24 radius: 8 background: theme.primary }
	Rectangle { width: 160 height: 24 radius: 8 background: theme.secondary }
}
```

The axis is read like any other property, so an expression can flip it with the
window instead of duplicating the children:

```goi
Flex {
	direction: window.width < 700 ? "column" : "row"
	spacing:   12

	// …
}
```

## Properties

| Property | Type | Notes |
|---|---|---|
| `direction` | enum | `row` (default) or `column`; which axis the children run along |

Everything else is a Row's or Column's: `flex` on a child shares the leftover
space along the axis, a child's `alignSelf` overrides the cross alignment, and
the box accepts the common sizing, padding, border and scrolling properties. A
Flex is a `Row` or a `Column` at paint time, so a design can swap one for the
other without changing how the page looks.

This is a container: `spacing` and its alias `gap`, `crossAxisAlign` and `mainAxisAlign` are the shared container properties described on [Common properties](/guide/common-properties/#containers-and-spacing).

## Reordering and dropping

A `Flex` is also the list that owns drag and drop. Its direct `Draggable`
children can be reordered with `onMove`; a child from another list can be
dropped with `onDrop`; and desktop files arrive through `onDropFile`. Each
row should carry a `key` and a `flip` duration:

```goi
Flex {
	direction: column
	gap:       8
	onMove:    store.App.move
	onDrop:    store.App.drop

	for _, p := range store.App.packages {
		Draggable {
			key:    p.id
			flip:   120ms
			data:   formatf("%d", p.id)
			height: 56

			Row {
				GestureDetector {
					dragHandle: true
					width:      32
					height:     40
				}
				Text { text: p.name }
			}
		}
	}
}
```

| Property | Type | Notes |
|---|---|---|
| `accepts` | enum | `any` (default) internal drags, `files` desktop files, or `all` |

| Event | Handler | Notes |
|---|---|---|
| `onMove` | `func(from int, to int)` | A live reorder step; the app moves its slice and calls `Store.SetData` |
| `onDrop` | `func(data string, index int)` | A drag released from another list |
| `onDropFile` | `func(path string, index int)` | One desktop file released on the list |

The target `Flex` draws the outline automatically. `onDragEnter` and
`onDragLeave` are available on `DropTarget` when a design wants its own
feedback.

## From Go

```go
actions := w.MustByID[*ui.Flex]("actions")
actions.Direction.Set("column") // and "row" again on a wide window
```

Every element also accepts the [common properties](/guide/common-properties/).
