---
title: "Haptics and sharing"
sidebar:
  label: "Haptics and sharing"
---

Two calls a phone makes that a desktop does not: a short vibration under the
finger and the system share sheet. Both are safe to call anywhere; where the
platform has nothing to do, they do nothing.

## Haptics

```go
ui.Haptic("light")   // 20 ms, a tick
ui.Haptic("medium")  // 30 ms, a tap that landed
ui.Haptic("heavy")   // 50 ms, a refusal or a long press
```

The framework asks SDL for the phone's vibrator, so the same call rumbles a game
controller on a desktop. A machine with neither does nothing. Call it from an
event handler, which runs on the UI goroutine:

```go
button := w.MustByID[*ui.Button]("delete")
button.OnClick(func(ui.ClickEvent) {
	ui.Haptic("heavy")
	remove()
})
```

Haptics are a normal permission, so the generated manifest always declares
`VIBRATE` and the phone never asks the user. The user can still turn vibration
off in the system settings, and the phone then ignores the call.

## Sharing

```go
if err := ui.Share("Look at this: https://example.com"); err != nil {
	log.Print(err) // a desktop has no share sheet
}
```

A phone opens its own chooser with the text, so the user picks the application
the way they do everywhere else. A desktop has no such sheet: `ui.Share` returns
`ui.ErrNoShare` there, and the app can fall back to the clipboard:

```go
if err := ui.Share(link); errors.Is(err, ui.ErrNoShare) {
	ui.SetClipboard(link)
}
```

The chooser belongs to the system and is fire-and-forget: there is no callback
that says which application the user picked, and the call returns before the
sheet is shown.