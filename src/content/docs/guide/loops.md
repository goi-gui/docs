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
