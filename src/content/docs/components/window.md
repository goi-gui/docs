---
title: "Window"
---

The root of the tree. It owns the title, the theme, the client area and the
native window's own chrome: size limits, resize, minimize, maximize and
fullscreen.

[All components](/components/)

<p align="center">
  <img src="/img/components/window-light.png" alt="Window in light mode" style="max-width:45%; height:auto; margin:0 1%;" />
  <img src="/img/components/window-dark.png" alt="Window in dark mode" style="max-width:45%; height:auto; margin:0 1%;" />
</p>

## In a `.goi` file

```goi
Window {
	id:          main
	title:       "My app"
	theme:       light // light | dark | a name the app registered
	titleBar:    system // system | custom
	width:       900
	height:      600
	minWidth:    420 // the window cannot be dragged smaller
	minHeight:   360
	maxWidth:    1200 // ...nor larger
	maxHeight:   900
	resizable:   true // false: no user resize, and no maximize
	minimizable: true // false: the framework refuses minimize requests
	maximizable: true // false: the framework refuses maximize requests
	minimized:   false // the live state; the platform reports it back
	maximized:   false
	fullscreen:  false // true: fill the display
	barIcons:    auto  // auto | light | dark: the system bar icons
	direction:   ltr   // ltr | rtl: the layout direction
}
```

## Properties

| Property | Type | Notes |
|---|---|---|
| `title` | string | window title |
| `theme` | string | `light`, `dark`, or any name the app registered with `DefineTheme`; when omitted, the scheme follows the desktop accent in the system's light or dark mood (falling back to the Material 3 baseline) |
| `themeTransition` | theme transition | `crossfade 500ms` blends the schemes, `wipe 500ms` reveals the new one from the top down behind a soft, blurred edge; `none` (default) switches at once |
| `titleBar` | enum | `system` (default) or `custom` |
| `minWidth`, `minHeight` | number | the smallest the user can drag the window |
| `maxWidth`, `maxHeight` | number | the largest; `-1` (default) means no limit |
| `resizable` | bool | `false` turns off the user's resize and the maximize button |
| `disableResize` | bool | the older spelling: `true` is `resizable: false` |
| `minimizable` | bool | `false` makes the framework refuse minimize requests |
| `maximizable` | bool | `false` makes the framework refuse maximize requests |
| `minimized` | bool | asks the window to minimize; `window.minimized` reports the live state |
| `maximized` | bool | asks the window to maximize; `window.maximized` reports the live state |
| `fullscreen` | bool | `true` fills the display |
| `barIcons` | enum | `auto` (default) picks light or dark system bar icons from what the design draws behind them; `light` and `dark` force it |
| `direction` | enum | `ltr` (default) or `rtl`, the layout direction of the whole window |

## Right-to-left

A window with `direction: rtl` runs horizontal flow from the right: rows,
toolbars, menu bar titles, tabs and the navigation bars put the first child on
the right, a column's `start` is its right edge, a split view puts its first
pane on the right, and a menu, popover or context menu hangs from the right
edge. Go writes the same switch with `w.Root().Direction.Set("rtl")`.

`Text` with no explicit `align` follows its own paragraph: an Arabic or Hebrew
paragraph sits on the right and a Latin one on the left. A written `start` or
`end` follows the window's direction, so one design works in both.

The common components mirror too: a `Button`'s leading icon and a `Chip`'s
leading glyph move to the right, `Checkbox`, `RadioButton` and `Switch` put their
control on the right with the label beside it, a `ListItem`, `MenuItem`,
`TreeItem` and `Accordion` put their leading icon or arrow on the right, a
`TopAppBar` puts its navigation icon on the right, a `Banner` or `Snackbar` puts
its action on the left, and a `Select` puts its drop arrow on the left with the
value against the right edge. A `TreeItem`'s nested rows indent from the right,
and a `Pagination` row starts with its previous arrow on the right.

Text fields, search bars and number fields mirror too: the leading icon or slot
takes the right edge, the trailing one the left, the value and label sit against
the right, the caret starts at the right and a number field's stepper column
moves to the left. A left-to-right value in that field is right-aligned; an
Arabic or Hebrew value starts at the right. The value still scrolls to the
caret. Mixed right-to-left and left-to-right spans are mapped run by run:
clicks land on the nearest visual caret boundary, the caret and selection draw
in visual run order, and Left/Right arrows walk visual positions (including a
pure Arabic or Hebrew value), while word jumps stay logical.

`TextArea` right-aligns every line and uses the same bidi run mapping for
clicks, selection bands and the caret; `Slider` measures its value from the
right and swaps its icons and fill, and `Rating` fills its stars from the right.
A `Wrap` and a `Grid` start their runs at the right, and a table puts its first
column on the right: header labels follow the cell alignment, the sort arrow
takes the trailing (left) edge, and a column resizes from that edge.

A horizontal scroller starts at the right of its content: offset zero shows the
first logical child, the wheel and the drag follow the hand, and the scrollbar
thumb starts at the right edge and walks left. This covers a scrolling `Row` and
a table wider than its frame. A `Carousel` still keeps its left-to-right
offsets.

A phone draws the window edge-to-edge, under the status and navigation bars. The
design reads their heights as `app.statusBarHeight` and `app.navigationBarHeight`
when it wants to keep clear of them. The bars' own icons follow the colour behind
them: `barIcons: auto` measures the band each bar covers and picks light icons
over a dark backdrop and dark icons over a light one, again whenever the content
scrolls or a picture changes. `light` and `dark` force the choice, which is what
a design wants when it knows better than the average colour — a mostly dark photo
with a white strip under the bar, say. A desktop window has no system bars and
ignores the property.

`minWidth`/`maxWidth` (and their height pair) are common properties, so a child
can use them to bound its own layout; on `Window` they also constrain the native
window. The limits are logical pixels, so they follow the display scale.

Without `width`/`height`, Wayland decides: the window is created with no size
and waits for the compositor's first configure, so niri's default column (half
width, full height) is the real starting size. The app reads it from
`Window.Size` and lays out from there. Other backends keep the 480×320 start, and
a design that names only one side gets 480/320 for the missing one. On the web
the browser viewport is the default.

`resizable: false` removes the resize edges and the title bar's maximize
button, and `Window.ToggleMaximize` becomes a no-op. `disableResize: true` is
the same switch read the other way round and still works, so an older design
needs no edit; when the two disagree, either one saying "off" wins. `fullscreen` is a separate switch and still works, so a kiosk can
ask for a fixed size in windowed mode and fill the screen when the user asks for
it.

`minimizable` and `maximizable` gate the framework's own requests: the buttons a
custom title bar draws with `Window.Minimize` and `Window.ToggleMaximize`, and
the equivalent `Set…` calls. SDL has no flag for the platform's own title bar
buttons, so a system-decorated window keeps those; `false` is what a design's
own chrome follows.

`minimized`, `maximized` and `fullscreen` are requests when written, and live
state when read. Writing one asks the native window to move to that state; what
the window actually is comes from the platform, which reports it every frame, so
a design reads the truth as `window.minimized`, `window.maximized` and
`window.fullscreen` — those follow the user's title bar and task bar actions
too, not only the last request. `Minimized()`, `Maximized()` and `Fullscreen()`
from Go report the same live value, and so do they if a compositor refuses a
request: the window stays honest about what it is:

```goi
store App {
	Restore func()
}

Button {
	label:   "Restore"
	visible: window.maximized
	onClick: store.App.Restore
}
```

A declared `maxWidth`/`maxHeight` also disables maximizing: the maximized size
would exceed the cap the design asked for, so a maximize from the title bar is
undone on the next frame and `ToggleMaximize` does nothing. Leave the maximum
out (`-1`) for a window that should be able to fill the screen. Fullscreen is
never capped, which is the point of the separate switch.

The limits are enforced on every size change the window sees — a drag, a
compositor request, a maximize that is being undone — not only at startup, so a
compositor that ignores the window's size hints still cannot make the client
draw outside the design's bounds. A window whose current size falls outside a
newly declared limit is resized to fit at once.

All six are read on every frame, not just at startup, so an expression or a
`Set` from Go reaches the platform without a reload:

```goi
store App {
	MinW float64
}

Window {
	minWidth: store.App.MinW // -1 means no limit here too
}
```

```go
w.Root().DisableResize.Set(true)
w.Root().Fullscreen.Set(true)

// The limits have setters too; -1 clears one.
w.Root().SetMinWidth(600)
w.Root().SetMinHeight(400)
w.Root().SetMaxWidth(-1)
w.Root().SetMaxHeight(-1)
```

A window whose current size falls outside a newly set limit is resized to fit,
which is what a design asking for `minWidth: 600` on a 480-wide window needs.

On a maximized window the limits do not apply while it stays maximized (the
compositor owns that geometry, and resizing it there is a protocol violation);
that is why a declared maximum turns maximize off instead.

`titleBar` is read when the window is created, so changing it needs a restart.
`custom` hides the platform title bar; draw your own with
[TitleBar](/components/titlebar/) and wire its buttons to `Window.Minimize`,
`Window.ToggleMaximize` and `Window.Close`.

A `custom` window is frameless, so the design owns the whole frame: the outer
6 logical pixels resize it, and the title bar moves it. Both are handled by the
platform, so a press on a resize edge or on the drag region never turns into a
click on whatever is underneath.

## Remembering size and position

`App.RememberWindowState` keeps the window's normal position, client size and
maximized state between runs. Call it before `LoadWindow`; pass a distinct name
for each app or layout so separate applications do not share one entry:

```go
app, err := ui.NewApp()
if err != nil {
	log.Fatal(err)
}
defer app.Close()

app.RememberWindowState("com.example.notes")
win, err := app.LoadWindow("ui/Main.goi")
```

The first run starts from the design's size and the platform's default
placement. On close the state is written to the user config directory
(`~/.config/goi/window-<name>.json` on Linux, the equivalent application
support folder on macOS and Windows). The next run restores the same size and
maximized state, plus the position where the desktop allows it — Wayland
compositors deliberately ignore global window positions, so there only the size
and maximized state come back.

If a remembered position would land offscreen, for example after unplugging a
monitor, the window is centred on the primary display; a remembered size larger
than the primary display is clamped to it. The state is saved when the window
closes cleanly, so a crash or a forced kill keeps the previous saved values. A
design that explicitly sets `maximized` keeps its own request. Browser and
Android builds accept `RememberWindowState` but do not persist geometry.

## From a design

An event can drive the window without a store handler:

```goi
Button { label: "Close" onClick: window.close }
Button { label: "Minimize" onClick: window.minimize }
Button { label: "Maximize" onClick: func() { window.maximize(true) } }
Button { label: "Restore" onClick: func() { window.maximize(false) } }
Button { label: "Toggle" onClick: window.toggleMaximize }
Button { label: "Fullscreen" onClick: func() { window.fullscreen(true) } }
Button { label: "Windowed" onClick: func() { window.fullscreen(false) } }
```

The names are valid only in an event property (`onClick`, `onSubmit`, ...); the
design language has no event scripting. `window.maximize` and `window.fullscreen`
take one bool, `window.toggleMaximize`, `window.minimize` and `window.close`
take none. The same controls are exported as `Window` methods from Go.

## From Go

```go
// The design's width and height size the window; a file without them starts at
// 480×320. RegisterAssets supplies an embedded design, and the nohotreload
// build tag keeps the disk watcher off.
win, err := app.LoadWindow("app.goi")
if err != nil {
	return err
}
win.Bind(func(w *ui.Window) error {
	w.Root().Theme.Set("dark")
	return nil
})

// Window controls, usable from any handler in Bind.
w.Minimize()          // w.SetMinimized(true)
w.ToggleMaximize()
w.Maximize(true)      // w.SetMaximized(true); false restores
if w.Maximized() {
	// the window is maximized, whether Go or the user asked
}
w.Fullscreen(true)    // w.SetFullscreen(true); false leaves it
full := w.Fullscreen() // the no-argument form reads the live state
w.Close()

// Every switch has a getter and a setter.
w.SetResizable(false)
w.SetMinimizable(false)
w.SetMaximizable(false)
resizable := w.Resizable()
fmt.Println(w.Size())  // client size in logical pixels
fmt.Println(w.Title()) // the title the design declared

// Key presses, whether or not a field has focus.
off := w.OnKey(func(e ui.KeyEvent) {
	if e.Mods.Control() && e.Key == ui.KeyEnter {
		submit()
	}
})
_ = off // see Keyboard: do not unsubscribe at the end of Bind

// Files dropped on the window outside a DropTarget.
w.OnDropFile(func(e ui.DropFileEvent) {
	openFile(e.Path)
})

// The size limits are properties, so state lives where every other property
// does.
w.Root().SetMinWidth(600)
w.Root().SetMaxWidth(-1)

// A custom scheme, defined under its Name for the file to select.
brand := *ui.M3LightTheme()
brand.Name = "brand"
brand.Colors.Primary = 0x00695CFF
win, _ := app.LoadWindow("app.goi")
win.DefineTheme(&brand)

// Or a whole scheme from one seed colour.
win.DefineTheme(ui.NewThemeFromSeed(0x6750A4FF, true)) // darkFromSeed
```

`app.Run()` starts the event loop and blocks until the window closes or
`app.Quit()` is called. `defer app.Close()` releases the file watcher and the
platform resources; `app.Post` runs a function on the UI goroutine, which is how
a background goroutine updates the window (see [Async work](/guide/async/)).

`OnKey` reports every key press without consuming it; see
[Keyboard](/system/keyboard/) for the key list and the editing shortcuts.
`OnDropFile` receives a desktop file dropped outside every `DropTarget`; see
[Drag and drop](/guide/drag-and-drop/) for card-level drops.

The desktop's language is available to both sides as
`app.systemLanguage` / `Window.SystemLanguage()`:

```goi
Text {
	text: app.systemLanguage // tr, en, de…
}
```

Every element also accepts the [common properties](/guide/common-properties/).

## A window-wide font

`fontFamily` on the window is inherited by every element under it:

```goi
Window {
	fontFamily: "Nunito"
}
```

The family has to be registered first with `LoadFont`, `LoadFontFamily` or
`LoadVariableFont`, except the built-in Roboto; see [Fonts](/guide/fonts/).
