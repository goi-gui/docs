---
title: "Native menu"
---

On macOS, an app can install a real menu bar through `Window.SetAppMenu`.
Describe the top-level menus and their items, and register handlers by item ID
with `Window.OnMenu`. Both are usually called inside `Bind`:

```go
win.Bind(func(w *ui.Window) error {
	err := w.SetAppMenu([]ui.AppMenu{
		{Label: "File", Items: []ui.AppMenuItem{
			{ID: "new", Label: "New", Shortcut: "Mod+N"},
			{ID: "open", Label: "Open…", Shortcut: "Mod+O"},
			{Separator: true},
			{ID: "close", Label: "Close", Shortcut: "Mod+W"},
		}},
		{Label: "Edit", Items: []ui.AppMenuItem{
			{ID: "wrap", Label: "Word wrap", Shortcut: "Mod+Shift+W", Checked: wrap},
			{ID: "readonly", Label: "Read only", Disabled: !hasFile},
		}},
	})
	if errors.Is(err, ui.ErrMenuUnsupported) {
		// Linux, Windows and mobile have no standard application menu bar
		// here; keep the in-app Menubar visible instead.
	} else if err != nil {
		return err
	}
	w.OnMenu("new", func() { newDocument() })
	w.OnMenu("open", func() { openDocument() })
	w.OnMenu("wrap", func() {
		wrap = !wrap
		_ = w.SetAppMenu(currentMenus(wrap, hasFile)) // replace to refresh Checked
	})
	return nil
})
```

`AppMenu` has a `Label` and `Items`; each `AppMenuItem` has `ID`, `Label`,
optional `Shortcut`, `Disabled`, `Checked`, `Separator` and a nested `Submenu`.
An item with no `ID` and no `Submenu` still shows as a label but does nothing.
`SetAppMenu` replaces the whole menu each call, so rebuild the slice to change a
check mark, enabled state or recent-files list. On macOS the first menu is the
application menu with **Quit** (`Mod+Q`); your menus follow it.

Shortcuts use `BindShortcut` syntax: modifiers `Mod` (Command on macOS),
`Ctrl`, `Alt`, `Shift` and `Super`, plus a letter, digit, `F1`–`F12`, `Enter`,
`Escape`, `Tab`, `Space`, `Backspace`, `Delete` or an arrow key, for example
`"Mod+Shift+S"` or `"Alt+Enter"`. An unparsable shortcut leaves the item without
an accelerator.

Handlers run on the UI goroutine after the menu click is queued, like any other
event. `Bind` clears menu registrations (as it does shortcuts), so register
them inside `Bind` together with the menu. On macOS the menu bar belongs to the
application rather than one window, so with a single window it follows
`SetAppMenu` directly.

## Platform support

- **macOS** builds native `NSMenu` / `NSMenuItem` objects through the
  Objective-C runtime: labels, separators, submenus, key equivalents,
  disabled and checked items, and Quit.
- **Windows** builds a Win32 menu bar on the SDL window's HWND through
  `CreateMenu`/`AppendMenuW`/`SetMenu`. A comctl32 window subclass receives
  `WM_COMMAND` and handles menu shortcuts (`Ctrl` for `Mod`); the menu displays
  the shortcut beside each label. Labels and submenus, separators, disabled and
  checked items work; rebuilding the menu replaces it.
- **Linux, Android and the browser** return `ui.ErrMenuUnsupported`. Linux
  desktops do not agree on a global application menu; use the in-app
  [Menubar](/components/menubar/) for a menu that works everywhere, or treat
  `ErrMenuUnsupported` as the signal to fall back to it. Keep the same menu data
  and handlers so one design serves both paths.
