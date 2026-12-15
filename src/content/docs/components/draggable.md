---
title: "Draggable"
---

A wrapper that lifts its content for a drag. The child is painted normally; while
the drag is live, goi paints a ghost copy at the pointer and fades the source in
place. A `Flex` can reorder its direct `Draggable` children, and a `DropTarget`
or another `Flex` can accept the drop.

[All components](/components/)

<p align="center">
  <img src="/img/components/draggable-light.png" alt="Draggable in light mode" style="max-width:45%; height:auto; margin:0 1%;" />
  <img src="/img/components/draggable-dark.png" alt="Draggable in dark mode" style="max-width:45%; height:auto; margin:0 1%;" />
</p>

## In a .goi file

Wrap the row, then mark the place a press may grab it with a `GestureDetector`:

```goi
Draggable {
	id:   pkg
	data: "package-42"

	Row {
		GestureDetector {
			dragHandle: true
			width:      32
			height:     40
			cursor:     grab
			Icon { icon: drag_indicator }
		}

		Text { text: "Package" }
	}
}
```

Without a `dragHandle` detector the whole `Draggable` is the grab area. Give a
row a `key` when it sits in a loop, so a reorder keeps its nodes and `flip`
animates the move.

## Properties

| Property | Type | Notes |
|---|---|---|
| `data` | string | The value a drop handler receives. For a numeric id, use `formatf("%d", p.id)` |
| `disabled` | bool | A disabled Draggable keeps its clicks but never lifts |

## Events

| Event | Handler | Notes |
|---|---|---|
| `onDragStart` | `func()` | The pointer left the slop and the ghost appeared |
| `onDragEnd` | `func()` | The drag ended, with or without a drop |

## From Go

```go
pkg := w.MustByID[*ui.Draggable]("pkg")
pkg.OnDragStart(func(e ui.DragEvent) { status.Set("dragging") })
pkg.OnDragEnd(func(e ui.DragEvent) { status.Set("idle") })
```

Every element also accepts the [common properties](/guide/common-properties/).