---
title: "Events"
sidebar:
  label: "Events"
---

An event property is how a design tells Go that something happened. Its value
is a function, never a call: a store handler, a props callback, a setup
function, or an inline Go function. Go registers the handler body with
`Store.SetHandler`. The same handlers are available as Go subscriptions on the
node, so a component can be driven entirely from Go when that is simpler.

```goi
store App {
	OnOpen func(id string)
}

Window {
	Button {
		label:   "Open"
		onClick: func() {
			store.App.OnOpen("42")
		}
	}
}
```

```go
w.Bind(func(w *ui.Window) error {
	return w.Store("App").SetHandler("OnOpen", func(id string) { open(id) })
})
```

## A function value

The value of an event property is a function that returns nothing. A result
belongs in a property, a comparison or a loop, not in an event:

```goi
TextField {
	onEdit:   store.App.onQuery
	onSubmit: store.App.onQuery
}
```

Drop the parentheses from a call: `onClick: store.App.onOpen` passes the
handler, and `onClick: store.App.onOpen("42")` is a compile error. When the
handler needs an argument the design supplies, or when it should drive a node
or the window, write an inline Go function:

```goi
Button {
	onClick: func() {
		store.App.onOpen("42")
	}
}
```

The window's Router is an event source too: `onClick: router.back` passes the
action itself, and a path-taking action is an inline call,
`onClick: func() { router.push("/users") }`. See
[Router](/components/router/#the-router-handle).

An inline function captures the variables around it: loop variables, the
fragment's `props`, the file's setup values and functions, and every store.
Its parameters must match the event payload exactly, just like a named
handler. A payload the body ignores is Go's `_`:

```goi
Checkbox {
	onToggle: func(_ bool) {
		store.App.refresh()
	}
}
```

A component page lists the events it emits. A file's
[setup functions](/guide/setup/#events) can be passed as the value too. A
fragment can declare a handler prop and pass it on; the instance decides which
function it is:

```goi
// Toolbar.goi
props {
	onOpen func(id string)
}

Button {
	label:   "Open"
	onClick: func() {
		props.onOpen("42")
	}
}
```

The instance passes a store handler, a setup function, or an inline function:

```goi
// Main.goi
import Toolbar "./Toolbar.goi"

Window {
	Toolbar {
		onOpen: store.App.onOpen
	}
}
```

## Payload

A scalar event gives the inline function one typed parameter. `onScroll` gives
the offsets and whether the user moved them; a click carries no payload at all.

| Event | Inline signature |
|---|---|
| `onClick`, `onClickOutside` | `func()` |
| `onToggle` | `func(value bool)` |
| `onChange`, `onPlay`, `onPause`, `onEnd` | `func(value float64)` |
| `onSelect`, `onHover` | `func(value int)` |
| `onEdit`, `onSubmit`, `onCancel`, `onOK`, `onAction` | `func(value string)` |
| `onScroll` | `func(x float64, y float64, maxX float64, maxY float64, byUser bool)` |
| gestures | `func()` |

A named handler follows the same rule. This is why a handler declared as
`func(id string)` cannot be the value of `onClick`: the event passes nothing.

## The events

| Design property | Go call | Emitted by |
|---|---|---|
| `onClick: func() { store.App.Handler(...) }` | `OnClick(func(ui.ClickEvent))` | every element; the Go event has `X`, `Y`, `Button`; the design payload is empty |
| `onClickOutside: func() { store.App.Handler(...) }` | `OnClickOutside(func(ui.ClickEvent))` | every element; a primary press outside its subtree, on the press itself |
| `onToggle: store.App.Handler` | `OnToggle(func(bool))` | Checkbox, RadioButton, Switch, Chip |
| `onChange: store.App.Handler` | `OnChangeValue(func(float64))` | Slider |
| `onEdit: store.App.Handler` | `OnEdit(func(string))` | TextField, SearchBar (every keystroke); ColorPicker (every change) |
| `onSubmit: store.App.Handler` | `OnSubmit(func(string))` | TextField, SearchBar (Enter); DatePicker, TimePicker, ColorPicker (the picked value) |
| `onSelect: store.App.Handler` | `OnSelect(func(int))` | Tabs, NavigationBar, NavigationRail, List, Menu, Table, SegmentedButton, Carousel, and every chart (the slice or point) |
| `onHover: store.App.Handler` | `OnHoverPoint(func(int))` | charts: the point under the pointer, -1 when it leaves |
| `onPlay: store.App.Handler` | `OnPlay(func(float64))` | Audio, Video (payload: position in seconds) |
| `onPause: store.App.Handler` | `OnPause(func(float64))` | Audio, Video |
| `onEnd: store.App.Handler` | `OnEnd(func(float64))` | Audio, Video |
| `onCancel: store.App.Handler` | `OnCancel(func(string))` | TimePicker, ColorPicker |
| `onOK: store.App.Handler` | `OnOK(func(string))` | TimePicker, ColorPicker |
| `onDoubleTap: store.App.Handler` | `OnDoubleTap(func(ui.ClickEvent))` | GestureDetector |
| `onLongPress: store.App.Handler` | `OnLongPress(func(ui.ClickEvent))` | GestureDetector |
| `onPanStart`, `onPanUpdate`, `onPanEnd` | `OnPanStart/Update/End(func(ui.PanEvent))` | GestureDetector |
| `onMouseEnter`, `onMouseMove`, `onMouseLeave` | `OnMouseEnter/Move/Leave(func(ui.MouseEvent))` | GestureDetector: the pointer entering, moving over, or leaving its box |
| `onDragStart`, `onDragEnd` | `OnDragStart/End(func(ui.DragEvent))` | Draggable; the start and the end of one drag |
| `onDragEnter`, `onDragLeave`, `onDrop` | `OnDragEnter/Leave/Drop(func(ui.DragEvent))` | DropTarget; a drop carries data and index (-1) |
| `onDropFile` | `OnDropFile(func(ui.DropFileEvent))` | DropTarget and Flex; one path per event |
| `onMove`, `onDrop`, `onDropFile` | `OnMove(func(ui.ReorderEvent))`, `OnDrop(func(ui.DragEvent))`, `OnDropFile(func(ui.DropFileEvent))` | Flex; see [Drag and drop](/guide/drag-and-drop/) |
| `onScroll`, `onScrollToEnd`, `onScrollToStart` | `OnScroll(func(ui.ScrollEvent))`, `OnScrollToEnd(func())`, `OnScrollToStart(func())` | any element with `scroll: true`; see [Scrolling](/guide/scrolling/#scroll-events) |

### Go-only subscriptions

Some events are available only from Go, usually because their payload is a
struct the design language does not name:

| Go call | Emitted by |
|---|---|
| `OnSort(func(ui.SortOrder))` | Table; `SortOrder` has `Column`, `Key` and `Ascending` |
| `OnSeeked(func(time.Duration))` | Audio, Video; the new position |
| `OnResize(func(ui.TerminalSize))` | Terminal; the measured columns and rows |
| `OnExit(func(ui.TerminalExit))` | Terminal; the reader ended, with the exit code when a waiter was set |
| `w.OnKey(func(ui.KeyEvent))` | Window; every key press, whether or not a field has focus |
| `w.CaptureKey(func(ui.KeyEvent) bool)` | Window; runs before focused fields and shortcuts, consuming the key when it returns true |

The terminal events are described on [Terminal](/components/terminal/), and the
key event on [Keyboard](/system/keyboard/).

## From Go

Every event property has a matching subscription on the node. A subscription
returns an unsubscribe function, and registering it again after a hot reload is
safe:

```go
button := w.MustByID[*ui.Button]("save")
off := button.OnClick(func(e ui.ClickEvent) {
	fmt.Println(e.X, e.Y, e.Button)
})
_ = off // unsubscribe only if the subscription should end before the next Bind

field := w.MustByID[*ui.TextField]("query")
field.OnEdit(func(text string) { filter(text) })
```

`SetHandler` returns an error when the store declaration and the Go function
disagree about the parameters, which catches a typo in a handler name at load
time rather than at the first click. See [Store](/guide/store/#passing-handlers)
for the declaration rules.

## The app leaving the foreground

A phone backgrounds the app when the user presses home or switches away, and a
desktop hides the tab the same way in a browser. Media players pause at that
point, because the surface is gone and the sound should stop with the picture;
the ones that were playing resume when the user comes back. An app that has
state to save or a list to refresh subscribes to the change:

```go
w.Bind(func(w *ui.Window) error {
	w.OnLifecycle(func(paused bool) {
		if paused {
			saveDraft()
		}
	})
	return nil
})
```

Register it in Bind, like every other window subscription: a hot reload
replaces the callback. The pause and resume of media is the framework's; the
callback only tells the app.

## Values that change

An event is for a thing that happened once. A value that changes belongs in
`SetData`, a property or a `state` block; the next frame reads it. A loop that
rebuilds rows should use `Store.SetData` rather than an event per row, and
`ui.OnEachStore` when a row needs a Go handler. See [Store](/guide/store/) and
[State](/guide/states/).
