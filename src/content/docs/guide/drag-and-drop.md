---
title: "Drag and drop"
---

goi has one drag system for three jobs: reordering a list, moving an element
between lists, and accepting files from the desktop. It is built on the same
press, slop and pointer tracking as every other gesture.

## Reorder a list

A `Flex` reorders its direct `Draggable` children. The row carries a stable
`key` and a `flip` time; `onMove` receives indexes, and the app moves its slice:

```goi
Flex {
	direction: column
	gap:       8
	onMove:    store.App.move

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
					cursor:     grab
					Icon { icon: drag_indicator }
				}
				Text { text: p.name }
			}
		}
	}
}
```

`from` and `to` are indexes among the direct `Draggable` children. Do not put
a header inside the same loop; keep it as a sibling and it is ignored by the
index count.

The `GestureDetector` with `dragHandle: true` is optional. Without one the whole
`Draggable` is the grab area, which is convenient with a mouse and awkward on a
touch screen: a drag then starts instead of scrolling the column.

While the pointer is near the top or bottom edge of a scrolling list, goi
scrolls it at about 600dp per second, proportional to how close the pointer is.
The ghost is a paint copy of the source at the pointer; the source stays in its
slot, faded, so the layout does not jump.

## Move between lists

The target `Flex` also uses `onDrop`. It receives the source `data` and the
insertion index:

```goi
Flex {
	direction: column
	onDrop:    store.App.dropIntoInbox

	for _, p := range store.App.inbox {
		Draggable {
			key:  p.id
			data: formatf("%d", p.id)
			// …
		}
	}
}
```

`onDrop` only fires for a drag from another list. A drop back onto the source
list is the live `onMove` path, so the item is not moved twice. `accepts` is
`any` by default; `files` and `all` include desktop files.

For a card that is not a list, wrap it in `DropTarget`. It gets `onDragEnter`,
`onDragLeave`, `onDrop` and `onDropFile`, but no insertion index (`index` is -1).

## Desktop files

SDL reports the file paths; the window receives them even when no target is
under the pointer:

```go
win.OnDropFile(func(e ui.DropFileEvent) {
	fmt.Println(e.Path)
})
```

A `DropTarget` or `Flex` with `accepts: files` receives one `onDropFile(path,
index)` per file instead. A browser has no filesystem path for a dropped file, so
it stores the bytes under a `goi://picked/drop-N/name` src and delivers that
string as `path`; `Image`, `Video`, SVG, media and Go readers (`readSrc` users)
accept it like a picked file. Desktop drops still deliver the real path.

## From Go

Every event has a Go method: `Flex.OnMove`, `Flex.OnDrop`, `Flex.OnDropFile`,
`Draggable.OnDragStart`, `Draggable.OnDragEnd`, `DropTarget.OnDropFile`, and
`Window.OnDropFile`. `ui.DragEvent` carries the source, target, data and index;
`ui.DropFileEvent` carries the path.

Drag state belongs to the tree, not to `Bind`: a hot reload ends a drag, and the
app state that decides the order stays outside `Bind` like any other state.