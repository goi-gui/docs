---
title: "Loops"
---

`for` repeats an element with Go's `range` rules. It builds child elements from a
list, a map or a number; behaviour stays in Go.

```goi
store App {
	users   []user
	Tickets []Ticket
	Groups  []group
	onOpen  func(id string)
}

type user struct {
	FullName string
	Age      int
}

type Ticket struct {
	ID     string
	Title  string
	Unread bool
}

type group struct {
	Title string
	Rows  []row
}

type row struct {
	Label string
}
```

```goi
Window {
	Column {
		for i, user := range store.App.users {
			Row {
				Text {
					text: formatf("%d. %s", i + 1, user.FullName)
				}
			}
		}
	}
}
```

```go
w.Store("App").SetData("users", users) // any slice of structs
```

## The range forms

| Form | Gives |
|---|---|
| `for i, row := range store.App.rows` | index and element |
| `for _, row := range store.App.rows` | element only |
| `for i := range store.App.rows` | index only (a single name binds the key) |
| `for range store.App.rows` | neither |
| `for k, v := range store.App.counts` | key and value of a map, in sorted key order |
| `for i := range 5` | counts from zero to four |
| `for range 5` | counts, without the index |
| `for i := range len(store.App.rows)` | counts to the list's length |
| `for i := range store.App.count` | counts to a number from Go |

`_` ignores one name, exactly as in Go. A map is walked in sorted key order, so a
frame is stable.


## Keys

A key names the row an element belongs to. Write it on the element the loop
repeats, next to the loop variables:

```goi
for _, ticket := range store.App.Tickets {
	ListItem {
		key:         ticket.ID
		label:       ticket.Title
		supporting:  ticket.Status
	}
}
```

With a key, a data fill keeps the nodes of the items whose key did not change.
A field that is being edited keeps its focus and caret, a scroll keeps its
offset, an open popover stays open, and a component animation keeps running.
Only a new key builds a row, and only a missing key leaves one: a row with an
`in` fades in when it is added, and a row with an `out` fades out before it
is removed.

`key` can be a string, a number or a bool. A number is matched by its decimal
spelling, so `7` and `"7"` name the same row; use `formatf` for a composite
key:

```goi
key: formatf("%s:%d", ticket.Tenant, ticket.Number)
```

- **One key per row.** The first direct child that writes a key names the
  whole row; its siblings move with it. A loop may produce several elements per
  iteration (`Row` and `Divider`, for example) and only the first needs the key.
- **All rows or none.** If one iteration has no key, the whole fill falls back
  to position: every row is rebuilt as before, and no insert or remove effect
  plays.
- **Duplicates.** Two rows with the same key are a data mistake: the first row
  wins and the second is built as a new row, with one warning in the log.
- **Direct children only.** A key inside an `if` or on a nested element has no
  row to name; the checker reports it.
- **break and continue.** A reused row re-evaluates its own continue or break
  with the new item. A row that would need nodes a continue already removed is
  rebuilt; moving a break drops or builds the rows after it, while the rows
  before it keep their identity.
- A fill before the first frame is the starting state, so its rows do not play
  `in`; an item inserted after a frame does.
- A row that is leaving keeps playing its `out` across another data fill. If its
  key comes back before the effect ends, the same row reverses back in place.
- A list that becomes empty still knows which rows were showing; with `out`
  they leave one by one instead of vanishing.
- A `flip` duration on the keyed child slides a row from its old slot to its
  new one when a fill reorders the list, and gives `in`/`out` the same time to
  open or close the room around it; see
  [Moving rows](/guide/enter-exit/#moving-rows).
- A fragment used as the row child is one instance per row, setup included: an
  editing or open flag on one row stays there, and the row releases its state
  when it leaves.
- A fragment inside the loop is one instance **per row**: its props, setup state
  and conditionals are not shared with its siblings, and a removed row releases
  its copy. See [Fragments in a loop](/guide/fragments/#fragments-in-a-loop).

## Loop bodies

The body is a list of members, so it can hold any element, a nested `for`, an
`if`, or a slot:

```goi
Column {
	for _, ticket := range store.App.Tickets {
		if ticket.Unread {
			ListItem {
				label:    ticket.Title
				selected: true
				onClick:  func() { store.App.onOpen(ticket.ID) }
			}
		}
	}
}
```

Inside the body, `row.Field` reads a field of the current element, and those
values can feed properties, conditions and handler arguments. The language
server checks every field against the declared row type.

## Rebuilding

A list variable rebuilds only the loops that walk it, and only when it is set
with `Store.SetData`. Everything else keeps its nodes:

```go
w.Store("App").SetData("Tickets", fetched) // the rows are rebuilt now
w.Store("App").SetData("Count", len(fetched)) // this only re-reads a number
```

Row ids are not registered, because every row would otherwise collide. Reach a
part of a row with `ui.Descendant` — or hook each row with `ui.OnEachStore`:

```go
ui.OnEachStore[*ui.ListItem](w.Store("App"), "Tickets", func(row *ui.ListItem, t Ticket) {
	row.OnClick(func(ui.ClickEvent) { open(t.ID) })
})
```

`OnEach` runs for every row the loop builds, including rebuilt ones, and gets the
item the row was built from. It must be safe to call twice.

## Nested loops

A loop inside a loop sees both sets of variables, and the inner loop is rebuilt
when its own list is set:

```goi
for _, group := range store.App.Groups {
	Column {
		Text {
			text: group.Title
		}

		for _, row := range group.Rows {
			Text {
				text: row.Label
			}
		}
	}
}
```
