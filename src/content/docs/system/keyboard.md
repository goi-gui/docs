---
title: "Keyboard input"
sidebar:
  label: "Keyboard"
---

`Window.OnKey` subscribes to key presses. It fires for every press in the
window, whether or not a text field has focus, and it does not consume the event:
the focused field still receives the key and the framework's own editing
shortcuts still run.

```go
off := w.OnKey(func(e ui.KeyEvent) {
	if e.Key == ui.KeyEscape {
		closeDrawer()
	}
})
_ = off // keep it only to unsubscribe before the next reload
```

`OnKey` belongs in `Bind`, so it is registered again after every hot reload. Do
not `defer off()` inside `Bind`: that would unsubscribe as soon as `Bind`
returns.

## Capturing a key first

`Window.CaptureKey` registers a handler that runs after `OnKey` notifications
and before the focused field, an open command palette or the framework's own
shortcuts. Return `true` to consume the press, or `false` to let it continue:

```go
win.CaptureKey(func(e ui.KeyEvent) bool {
	if !popupOpen {
		return false
	}
	switch e.Key {
	case ui.KeyUp:
		selectPrevious()
		return true
	case ui.KeyDown:
		selectNext()
		return true
	case ui.KeyEnter:
		accept()
		return true
	case ui.KeyEscape:
		closePopup()
		return true
	}
	return false
})
```

This is how a popup opened below a `Code` caret can take Arrow, Enter and
Escape without editing the code or moving field focus. `CaptureKey` belongs in
`Bind` too, so it is registered again after every hot reload.

The framework provides one default development shortcut: in builds made by
`goi run` or `goi serve`, `Ctrl+Shift+I` on Windows and Linux and `Cmd+Shift+I`
on macOS toggles the visual [Inspector](/guide/inspector/) overlay without
calling `app.ShowInspector`. Release builds from `goi build` and `goi pack`
leave the shortcut out. Registering a `BindShortcut` for the same combination
overrides it.

## The event

```go
type KeyEvent struct {
	Key  ui.Key
	Mods ui.Mods
}
```

| `Mods` field | Meaning |
|---|---|
| `Shift` | Shift is held |
| `Ctrl` | Ctrl is held |
| `Alt` | Alt is held |
| `Super` | the platform's Super/Command key is held |
| `Control()` | the platform's primary shortcut modifier: Ctrl elsewhere, Super on macOS |

```go
w.OnKey(func(e ui.KeyEvent) {
	if e.Mods.Control() && e.Key == ui.KeyEnter {
		submit()
	}
	if e.Mods.Shift && e.Key == ui.KeyTab {
		focusPrevious()
	}
})
```

## Keys

| Constant | Key |
|---|---|
| `ui.KeyEscape` | Escape |
| `ui.KeyEnter` | Enter |
| `ui.KeyTab` | Tab |
| `ui.KeyBackspace` | Backspace |
| `ui.KeyDelete` | Delete |
| `ui.KeyLeft`, `ui.KeyRight` | arrow keys |
| `ui.KeyUp`, `ui.KeyDown` | arrow keys |
| `ui.KeyHome`, `ui.KeyEnd` | Home and End |
| `ui.KeyNone` | a key the framework does not name |

Editing shortcuts that use letters are handled inside text fields and are not
part of this list.

## Text input is separate

`OnKey` reports non-text keys. Typed characters are committed to the focused
text field as text, with IME composition handled by the field, so a handler that
wants the current value should read it rather than rebuild it from key events:

```go
field := w.MustByID[*ui.TextField]("search")
field.OnEdit(func(value string) { filter(value) })
field.OnSubmit(func(value string) { search(value) })
```

`OnSubmit` runs on Enter. Use it instead of comparing `KeyEnter` in `OnKey`
when the key should act on the focused field.

On a phone the field also chooses its keyboard: `keyboardType: emailAddress`
puts @ and .com in reach, `keyboardType: number` a keypad. The text inputs take
it, and the [TextField](/components/textfield/#properties) page lists the
values.

## On a phone

A long press on a field selects the word under the finger and opens a small bar
above it: copy, paste and select all. Dragging after the press extends the
selection from the word, a tap anywhere else puts the caret back, and the phone
gives a light tick as the bar opens. The bar is the framework's, drawn in the
scheme's colours, so a design needs to do nothing; it appears over the field and
drops below it when the field starts too near the top of the window.

The keyboard also shapes itself to the field: `keyboardType: emailAddress` puts
@ and .com in reach, `keyboardType: number` a keypad. The
[TextField](/components/textfield/#properties) page lists the values.

## Focus and editing

Text fields and other focusable elements share one focus per window:

- Tab and Shift+Tab move focus between them.
- Left/Right/Home/End move the caret; Ctrl+Left/Right move by word.
- Shift extends the selection, Ctrl+A selects all.
- Ctrl+C, Ctrl+X and Ctrl+V copy, cut and paste.
- Backspace and Delete remove around the caret; Ctrl+Backspace/Delete remove a
  whole word.
- The caret blinks while a field has focus. Typing or moving it shows the caret
  again for the next blink.
- Escape clears a static text selection.

These run before and independently of `OnKey`, which is why `OnKey` is safe for
window-level actions such as closing a drawer, a dialog or a page.
