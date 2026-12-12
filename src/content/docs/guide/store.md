---
title: "Store"
---

A handler may also be written as a method, `getName() string`, and may
return one value; setup code can call it. A `.goi` file holds no app logic. It declares the values it reads and the
handlers it calls in a `store` block; Go supplies both. That block is the only
connection between the design and the program. A file may also keep value
helpers and small local actions in a [setup block](/guide/setup/).

```goi
store App {
	Count   int
	Tickets []Ticket
	onInc   func()
	onOpen  func(id string)
	getName() string
}

type Ticket struct {
	ID     string
	Title  string
	Unread bool
}
```

`type Name struct` declares the shape of one row, with Go field syntax:
`Name Type`, no colon, no default. `store` declares the values and the
handlers the same way.

## Passing values

`w.Store("App").SetData(name, value)` writes a store field. Call it from `Bind`, or
from the UI goroutine through `App.Post` (see
[Updating from another goroutine](#updating-from-another-goroutine)), then read
it in the design as `store.App.Name`:

```go
func bind(w *ui.Window) error {
	w.Store("App").SetData("Count", 3)
	w.Store("App").SetData("Tickets", []Ticket{
		{ID: "1", Title: "Printer queue is stuck", Unread: true},
		{ID: "2", Title: "VPN will not connect"},
	})
	return nil
}
```

```goi
Window {
	Column {
		Text {
			text: formatf("%d open", store.App.Count)
		}

		for _, ticket := range store.App.Tickets {
			ListItem {
				label:    ticket.Title
				selected: ticket.Unread
				onClick:  func() { store.App.onOpen(ticket.ID) }
			}
		}
	}
}
```

Read a field back with a type, the way a map lookup works:

```go
count, ok := w.Store("App").Get[int]("Count")
```

`ok` is false when the store or field is missing, or when the value cannot
become `T`.

A value the app never sets reads its type's zero value: `""`, `0`, `false`, a
transparent colour, or an empty list. Nothing in a design has a default.

### Struct fields

A slice may hold structs or `map[string]any`. A struct field is matched by its
`goi` tag first, then by the field name with a lower first letter. An unexported
field is ignored, and so is a field tagged `goi:"-"`:

```go
type User struct {
	ID       string `goi:"id"`
	FullName string `goi:"fullName"`
	Points   []int
	private  bool   // ignored: unexported
	Ignored  string `goi:"-"` // ignored: the tag says so
}
```

Numbers are converted, so an `int` field can feed a `number` position. A `nil`
slice is an empty list, which is what the first frame has before a fetch returns.

### Nested fields

A store value may hold one declared type, and an expression walks into it with
another dot: `store.App.Device.Name`. A field that is itself a declared type keeps
going (`store.App.Device.Settings.Theme`), and a list field is walked like any
other store list:

```goi
Text { text: store.App.Device.Name }

for _, installed := range store.App.Device.InstalledApps {
	Text { text: installed.Name }
}
```

A prop works the same way inside a fragment: `props.Device.Name` reads a field
of a `Device` the instance passed, and `props.Device.InstalledApps` ranges like
any other list. The expansion replaces the prop with the caller's value followed
by the same fields, so `device: store.App.selectedDevice` plus
`props.device.Name` reads `store.App.selectedDevice.Name`.

The language server completes the fields after `store.App.Device.` and
`props.device.` from the declared type, and the checker rejects a field the type
does not declare.

### Rebuilding

Setting a list with `Store.SetData` rebuilds only the loops that walk it. Setting a
scalar keeps the nodes and re-reads the value, so `store.App.Loading` costs one
visibility toggle rather than a rebuild.

## Updating from another goroutine

The window is single-threaded: nodes, props and store data are touched by the
frame goroutine only. Slow work — an HTTP call, a database query, a file — runs
off that goroutine and comes back through `app.Post`. Keep the `*ui.App` next to
the window:

```go
go func() {
	tickets, err := fetchTickets() // any blocking call
	app.Post(func() {
		w.Store("App").SetData("Loading", false)
		if err != nil {
			w.Store("App").SetData("Error", err.Error())
			return
		}
		w.Store("App").SetData("Tickets", tickets)
	})
}()
```

- `Post` queues the function and wakes the loop, so an idle window runs the
  frame that shows the change; nothing has to poll.
- Queued functions run in the order they were posted, at the start of a frame,
  before layout. A batch posted together lands in one rebuild, not one per call.
- Everything inside the function is on the UI goroutine, so that is where the
  tree is read and written. The goroutine outside it must not touch `w` or call
  `Store.SetData` directly.
- A handler already runs on the UI goroutine, so a click does not need `Post`. A
  ticker, an HTTP client, a worker pool or an ffmpeg callback does.
- The request that is no longer wanted still answers: keep a sequence number in
  app state and drop a stale reply inside the posted function, as
  [`examples/map`](https://github.com/goi-gui/examples/tree/main/map) does with
  `searchSeq`.

## Passing handlers

`w.Store("App").SetHandler(name, fn)` registers the Go body a design's handler
calls. A handler is declared with its parameter types. Setup code and a value
position call it with parentheses; an event property takes it as a function
value, without parentheses, when it returns nothing:

```goi
store App {
	onInc  func()
	onOpen func(id string, limit uint)
}

Window {
	Column {
		Button {
			label:   "+"
			onClick: store.App.onInc
		}

		ListItem {
			label:   "42"
			onClick: func() { store.App.onOpen("42", 10) }
		}
	}
}
```

```go
w.Store("App").SetHandler("onInc", func() {
	count++
	w.Store("App").SetData("Count", count)
})
w.Store("App").SetHandler("onOpen", func(id string, limit uint) {
	open(id, limit)
})
```

A handler parameter may be a primitive, a slice, a map, a declared shape or a
variadic parameter. The design value is converted the same way for an event and
for a setup call; a design row becomes the declared Go shape.

- An inline event body runs when the event fires, not every frame, and captures
  the loop row around it, so `ticket.ID` is the row that exists at click time.
- A scalar event is the inline function's parameter: `onToggle` passes a bool,
  `onChange` a number, `onEdit` and `onSubmit` a string, `onSelect` an index.
  `onClick` carries no payload, and `onScroll` passes `x`, `y`, `maxX`, `maxY`
  and `byUser`.
- A handler that returns a value can feed a property or a comparison, but an
  event property needs one that returns nothing. `onClick: store.App.save` is an
  event; `text: store.App.title()` and `if store.App.ready() { … }` are values.
- A boolean position (an `if`, a `conditional` key, `visible`, `scroll`) needs a
  bool result. Any other result has to be compared first:
  `if store.App.count() == 1` or `scroll: store.App.status() == "active"`.
- A range may walk a handler that returns a list, a map or a number:
  `for _, row := range store.App.rows() { … }`. The handler is called after `Bind`
  registers it, so declare it before the loop is filled.
- A number may feed any Go numeric type; a bool and a colour may feed a
  `string` (`true`/`false`, `#rrggbb`).
- Calling a handler Go never registered, or passing it arguments it cannot
  accept, reports through `App.OnError` instead of killing the frame.

`Store.SetHandler` belongs in `Bind`, which runs again after every hot reload, so
re-registering there is enough. A handler registered outside `Bind` is carried
across a reload too, and so are the values `Store.SetData` stored. A carried value
whose store field changed type is reset to its zero value with a
warning:

```go
win.Bind(func(w *ui.Window) error {
	w.Store("App").SetData("Count", count)
	return w.Store("App").SetHandler("onInc", func() {
		count++
		w.Store("App").SetData("Count", count)
	})
})
```

Keep app state outside `Bind`: the function runs again on every reload, so a
variable declared inside it resets.

## Types

| Design type | Values |
|---|---|
| `bool` | `true`, `false` |
| `string` | any string |
| `int`, `int8`…`int64`, `uint`…`uint64`, `uintptr`, `float32`, `float64` | a number |
| `byte`, `rune` | a number |
| `color` | a colour literal or role |
| `[]T` | a slice, walked with `for` |
| `map[string]T` | a map, walked with `for` |
| `func(...)` | a handler; call it as a value, in a condition or as an event when it returns nothing. Its parameters may be primitive, `[]T`, `map[string]T`, a declared shape or a variadic `...T`; it returns zero or one value |

A store declared in a page file is local to that page: its own elements can read
it, an imported fragment cannot. A store in a file named `Auth.store.goi` under
the assets container is global: it is scanned at startup and every page can read
it. Store names are unique across the app, so `w.Store("Auth")` always names one
store. A file declares at most one store, and a global file's store name must
match its file name.

A `type` declared in an imported fragment or a global store file merges into the
design when its fields match; two different shapes with the same name stop the
load with a diagnostic naming both files.

## Rows without a handler per row

`ui.OnEachStore` hooks every row a loop builds, including rows rebuilt after a list
change. Use it when a row's behaviour is easier to write in Go than to route
through a store handler:

```go
ui.OnEachStore[*ui.ListItem](w.Store("App"), "Tickets", func(row *ui.ListItem, t Ticket) {
	row.OnClick(func(ui.ClickEvent) { open(t.ID) })
})
```

The hook runs again for every rebuilt row, so it must be safe to call twice.

## Lists built by hand

A single row is a loop over a one item list: keep the row in the design and call
`Store.SetData` with a slice of one. There is no cloned prototype node.

## Watching a field

`Watch` calls a function when a field is written with a value that differs from
the one it had. It is the Go-side answer to "when this changes, do that": saving
a board, validating a form, or filling a field derived from another one.

```go
unwatch := w.Store("Board").Watch("cards", func() { save(board) })
defer unwatch()
```

- The callback runs on the UI goroutine **when the next frame starts**, not
  inside `SetData`, so a frame that writes three fields calls each watcher once.
- A value written twice with the same contents does not fire: the comparison is
  by value (`reflect.DeepEqual`), so a rebuilt list with the same rows is quiet.
- A watcher that writes another watched field runs that field's watcher in the
  same frame. A watcher that keeps changing its own field is stopped after a few
  rounds and reported, instead of hanging the frame.
- The returned function removes the watcher. Hot reload replaces the tree, so
  every watcher goes with it and `Bind` registers them again.
- A field the store does not declare is reported when `Watch` is called, the same
  way `SetData` reports it.
## Background work

Store handlers run on the UI goroutine. A slow fetch belongs in a goroutine;
post its result back with `app.Post` before touching a property or `SetData`.
See [Async work](/guide/async/) for the pattern and the rules.
