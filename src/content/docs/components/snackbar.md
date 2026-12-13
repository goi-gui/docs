---
title: "Snackbar"
---

A short, transient message at the bottom of the screen.

[All components](/components/)

<p align="center">
  <img src="/img/components/snackbar-light.png" alt="Snackbar in light mode" style="max-width:45%; height:auto; margin:0 1%;" />
  <img src="/img/components/snackbar-dark.png" alt="Snackbar in dark mode" style="max-width:45%; height:auto; margin:0 1%;" />
</p>

## In a `.goi` file

```goi
Snackbar {
	label: "Saved to your library"
	width: 320
}
```

An action puts one command at the end of the bar, which is where an Undo
belongs:

```goi
Snackbar {
	id:       snack
	label:    "Message deleted"
	action:   "Undo"
	onAction: store.App.onUndo
	width:    320
}
```

## Properties

| Property | Type | Notes |
|---|---|---|
| `label` | string | the main text |
| `action` | string | the action label at the end; empty shows none |

## Events

| Event | Payload | Notes |
|---|---|---|
| `onAction` | `string` | the action label was pressed; the payload is that label |

## From Go

```go
snack := w.MustByID[*ui.Snackbar]("snack")
snack.Label.Set("Saved")
snack.SetVisible(true)
time.AfterFunc(3*time.Second, func() {
	app.Post(func() { snack.SetVisible(false) })
})
```

The action is a label the design names; Go subscribes to the press with the
label as the argument:

```go
snack.OnAction(func(action string) {
	if action == "Undo" {
		restore()
	}
})
```

The bar does not hide itself. Its visibility is the design's state (`visible:`
or `SetVisible`), so an app clears the same value that showed it when the
message has been read.

Every element also accepts the [common properties](/guide/common-properties/).
