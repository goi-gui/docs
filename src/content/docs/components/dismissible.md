---
title: "Dismissible"
---

Wraps one child that can be swiped away. The child follows the finger, the
surface behind it is revealed, and a release past 40% of the wrapper's size
slides it off, hides the wrapper and fires `onDismiss` with the direction.

[All components](/components/)

<p align="center">
  <img src="/img/components/dismissible-light.png" alt="Dismissible in light mode" style="max-width:45%; height:auto; margin:0 1%;" />
  <img src="/img/components/dismissible-dark.png" alt="Dismissible in dark mode" style="max-width:45%; height:auto; margin:0 1%;" />
</p>

## In a `.goi` file

```goi
Dismissible {
	id:        row
	direction: left

	Card {
		label: "Swipe left to delete"
	}
}
```

The child is laid out like a `Stack`: an undeclared child fills the box.

## Properties

| Property | Type | Notes |
|---|---|---|
| `direction` | enum | `horizontal` (default), `vertical`, `left`, `right`, `up`, `down` |
| `disabled` | bool | keeps the child from moving |
| `crossAxisAlign` | enum | `start`, `center`, `end`, `stretch`; placement across the wrapper |
| `mainAxisAlign` | enum | `start`, `center`, `end`, `stretch`; placement along the wrapper |
| `onDismiss` | event | fires with the direction the child left in |

`onDismiss` takes the direction as its one parameter:

```goi
store App {
	onDelete func(direction string)
}

Dismissible {
	onDismiss: store.App.onDelete
	Text { text: "Swipe me" }
}
```

## Behaviour

A press inside the wrapper starts a potential swipe. Once the pointer leaves the
8dp slop, the dominant axis decides what happens: an allowed swipe takes the
gesture and the child follows the pointer; a movement on the other axis is left
to the page or a scroll view under it, so a horizontal row inside a vertical
list still scrolls normally. A swipe is not a click, so the child's button does
not fire on release.

While the child moves, the wrapper shows an error-container surface and a delete
glyph at the edge being uncovered. A release short of the threshold eases the
child back. A release past it slides the child out, sets the wrapper invisible
and fires `onDismiss`. `Reset` from Go brings a dismissed wrapper back at rest.
Reduced motion skips the slide and applies the result on release.

## From Go

```go
row := w.MustByID[*ui.Dismissible]("row")
row.OnDismiss(func(direction string) {
	removeRow(direction) // the node is already hidden
})
row.Direction.Set("right")
row.Reset()
```

Every element also accepts the [common properties](/guide/common-properties/).
