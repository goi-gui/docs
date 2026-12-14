---
title: "System tray"
---

A system tray icon and menu for the running app, so it can stay reachable
after its window is closed or hidden. `Window.SetTray` uses SDL3's tray backend,
the same one that drives the desktop window:

- **macOS** shows a menu-bar status item.
- **Windows** shows a notification-area icon.
- **Linux** shows a StatusNotifier/AppIndicator icon when the desktop has a tray
  host; desktops without one may not display it.
- **Android** and **the browser** return `ui.ErrTrayUnsupported`; guard the call
  and keep an in-app fallback.

## Installing a tray

`SetTray` takes a bitmap icon, a tooltip and a list of `ui.TrayItem` rows:

```go
import (
	"image/png"
	"os"

	"github.com/goi-gui/goi/ui"
)

func installTray(win *ui.Window, openPrefs func()) error {
	f, err := os.Open("assets/icon.png")
	if err != nil {
		return err
	}
	defer f.Close()
	icon, err := png.Decode(f)
	if err != nil {
		return err
	}
	return win.SetTray(icon, "My app — running", []ui.TrayItem{
		{ID: "prefs", Label: "Preferences…"},
		{ID: "mute", Label: "Mute notifications", Checked: muted},
		{Label: "Theme", Submenu: []ui.TrayItem{
			{ID: "theme-light", Label: "Light"},
			{ID: "theme-dark", Label: "Dark"},
		}},
		{ID: "quit", Label: "Quit"},
	})
}
```

Call it inside `Bind` (or from another UI-goroutine function) and register the
click handlers with `OnTray`:

```go
func Bind(w *ui.Window) error {
	if err := installTray(w, showPrefs); err != nil && !errors.Is(err, ui.ErrTrayUnsupported) {
		log.Print(err)
	}
	w.OnTray("prefs", showPrefs)
	w.OnTray("mute", func() {
		muted = !muted
		refreshTray(w)
	})
	w.OnTray("theme-light", func() { w.Root().Theme.Set("light") })
	w.OnTray("theme-dark", func() { w.Root().Theme.Set("dark") })
	w.OnTray("quit", func() { app.Quit() })
	return nil
}
```

`OnTray` handlers run on the UI goroutine, so they may change properties,
`Theme` or show windows directly. `Bind` clears registrations on every hot
reload, so register them together with the tray inside `Bind`.

## Updating the tray

Call `SetTray` again to replace the tray icon, tooltip or menu. That is the way
to refresh a dynamic row: toggle `Checked` (`Checked: true` draws a check box),
change a `Label`, or set `Disabled: true`; subtrees in `Submenu` use the same
`TrayItem` fields. On the next build the old tray and its callbacks are
released. `ClearTray` removes the tray, and `SetTray(nil, "", nil)` does the
same. The tray belongs to the process: calling `SetTray` from a second window
replaces the first one.

## Platforms and limits

| Platform | Behaviour |
|---|---|
| macOS | Menu-bar item; `SetTray` returns an error if SDL cannot create it |
| Windows | Notification-area icon and popup menu |
| Linux (Wayland/X11) | StatusNotifier/tray icon when a tray host is running |
| Android | `ui.ErrTrayUnsupported` |
| Browser | `ui.ErrTrayUnsupported` |

An icon can be any `image.Image`; it is converted to RGBA for SDL. Keep it
square and around 22–64dp, like a desktop status icon. SDL3 tray menus have
checkable buttons and submenus but no separator rows; use spacing or a disabled
label if you need a visual break. Icon clicks open the menu on desktop
platforms, so a tray icon needs at least one menu item to be useful.
