---
title: "DropTarget"
---

A hit area that accepts a drag. It wraps its child like a `Stack`; while a drag
is over it, goi draws a faint primary wash and outline. A `DropTarget` has no
insertion index: a linear list that needs one uses a `Flex` with `onMove` and
`onDrop` instead.

[All components](/components/)

<p align="center">
  <img src="/img/components/droptarget-light.png" alt="DropTarget in light mode" style="max-width:45%; height:auto; margin:0 1%;" />
  <img src="/img/components/droptarget-dark.png" alt="DropTarget in dark mode" style="max-width:45%; height:auto; margin:0 1%;" />
</p>

## In a .goi file

```goi
DropTarget {
	id:      fileTray
	accepts: files

	Card {
		label: "Drop files here"
	}
}
```

A drop from a `Draggable` uses `accepts: any` (the default). `files` accepts an
operating-system file drop, and `all` accepts both.

## Properties

| Property | Type | Notes |
|---|---|---|
| `accepts` | enum | `any` (default), `files` or `all` |

## Events

| Event | Handler | Notes |
|---|---|---|
| `onDragEnter` | `func()` | A compatible drag entered the target |
| `onDragLeave` | `func()` | The drag left without a drop |
| `onDrop` | `func(data string, index int)` | An internal drag was released; index is -1 |
| `onDropFile` | `func(path string, index int)` | One desktop file was released; index is -1 |

## From Go

```go
tray := w.MustByID[*ui.DropTarget]("fileTray")
tray.OnDropFile(func(e ui.DropFileEvent) { addFile(e.Path) })
tray.OnDrop(func(e ui.DragEvent) { open(e.Data) })
```

A file dropped outside every `DropTarget` reaches the window instead:

```go
win.OnDropFile(func(e ui.DropFileEvent) { addFile(e.Path) })
```

Every element also accepts the [common properties](/guide/common-properties/).