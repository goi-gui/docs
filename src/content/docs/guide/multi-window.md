---
title: "Multiple windows"
---

A desktop app can open more than one top-level window in the same process.
`App.OpenWindow` (or `Window.OpenWindow` from a handler) loads a design from the
same assets as the first window and returns its own `*Window`:

```go
win, err := app.LoadWindow("ui/Main.goi")
if err != nil {
	log.Fatal(err)
}

settings, err := app.OpenWindow("ui/Settings.goi")
if err != nil {
	log.Print(err)
} else {
	settings.Bind(func(w *ui.Window) error {
		w.MustByID[*ui.Button](w, "done").OnClick(func(ui.ClickEvent) {
			w.Close() // closes only this window
		})
		return nil
	})
}
```

`OpenWindow` works before `Run` or from a UI handler while the app is running.
Each window has its own tree, layout, renderer surface, input focus, media
players and image/font caches, so one window can be a document and another a
preferences dialog without sharing widget state. Fonts, themes, language,
reduced motion, FPS/inspector overlays and the display preferences are shared
across the group; defining a theme or changing the language updates every open
window.

## Lifecycle

`Window.Close` closes only that window. The app keeps running until its last
window closes, or until `App.Quit` (or `App.Close`) shuts the whole group down.
Closing the primary window does not close secondary windows. Windows opened
after the first do not run the hot-reload watcher; edit and restart the app for
their design changes. Each window keeps its own event queue: mouse, keyboard,
drop, resize and close events are routed by SDL window id, and a borderless
window's custom-title-bar hit test belongs to that window.

Multiple windows are available on desktop platforms (Linux, Windows, macOS).
`OpenWindow` returns an error on Android and in the browser, where the process
has one activity or canvas surface; bind a handler to the error if the same code
must build there.
