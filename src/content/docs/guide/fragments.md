---
title: "Fragments"
---

A fragment is a `.goi` file that describes part of a window instead of a whole
one. It can take values, handlers and children from the file that uses it, so a
design stays small without copying the same block of elements around.

A file that declares `props`, or writes a slot of its own (`$children` or a named
`$name`), is a fragment.
The file a program loads must still be a `Window`; a fragment's root may be any
element, and the editor and `goicheck` never insist on a `Window` root, so a page
split out of a window is fine to open on its own.

## Defining a fragment

```goi
// Sidebar.goi

props {
	Title    string
	Subtitle string
}

Column {
	width:      280
	padding:    12
	spacing:    6
	background: theme.surfaceContainer

	Text {
		text: props.Title
		role: titleLarge
	}

	Text {
		text: props.Subtitle
		role: bodySmall
	}
}
```

`props` declares the typed inputs, the way Go declares fields: `Name Type`, no
colon, no default. The fragment reads them as `props.Name`.

## Importing and using one

An import names the alias first, the way Go writes an import. The path is
relative to the **importing file** and must stay inside the asset container:

```goi
// Main.goi

import Sidebar "./Sidebar.goi"

Window {
	Row {
		Sidebar {
			Title:    "Inbox"
			Subtitle: "12 unread"
		}

		Column {
			flex: 1
		}
	}
}
```

`Sidebar { ... }` is replaced by the fragment's root element, so the fragment
decides its own layout and the instance places it like any other child.

- A prop the instance leaves out is the **type's zero value** (`""`, `0`,
  `false`, `#00000000`), so a fragment never has to guard for a missing value.
  A slice, a map and a handler have no literal zero: a fragment that reads one
  needs the instance to pass it, and the checker says which prop and where.
- A prop type is written the way Go writes it: a primitive, `[]Ticket`, a map,
  a handler (`func(id string)`) or a declared `type`.
- Fragments may import fragments. A cycle is an error.
- Each instance keeps its own setup state and conditionals. A fragment used in a
  `for` loop is one instance **per row**, so an editing or open flag on one row
  does not reach its siblings, and removing the row releases that state.

## Passing values from the store

A prop can also be fed straight from the app's store.App. The fragment shows the
value and calls the handler; it never mentions `store` itself:

```goi
// Counter.goi

props {
	Count  int
	OnStep func()
}

Row {
	spacing: 8

	Text {
		text: formatf("%d", props.Count)
	}

	Button {
		label:   "+"
		onClick: props.OnStep
	}
}
```

```goi
// Main.goi

import Counter "./Counter.goi"

store App {
	Count  int
	onStep func()
}

Window {
	Counter {
		Count:  store.App.Count
		OnStep: store.App.onStep
	}
}
```

A slice prop is walked like a store list — `for _, row := range props.Rows` —
and the instance passes a list whose type matches the declaration. A handler
prop is called like a store handler: as a value or condition when it returns
one, or as an event property when it returns nothing. `event` is not available
inside the fragment, because the fragment decides what it passes. The instance
supplies the handler as a `store.App.`/`store.App.` reference, a setup function in the
caller's file, or a setup variable holding one. Its parameters and result must
match the prop's `func(...)` declaration; parameter names may differ. A handler prop is also callable from the fragment's `setup`
block with the signature the prop declares.

## Overriding the fragment's root

An instance property whose name is a prop sets that prop. Any other property is
applied to the fragment root, replacing the fragment's own value of the same
name:

```goi
import Sidebar "./Sidebar.goi"

Window {
	Sidebar {
		Title: "Inbox"
		width: 320 // overrides the fragment's width: 280
	}
}
```

`id` is the one shared name: a fragment that declares an `id` prop takes the
instance's `id:` as that value, so instance-id scoping is off for it.

## Passing children

A fragment marks where children go with `$children`:

```goi
// Card.goi

Column {
	gap: 5

	$children
}
```

```goi
// Main.goi

import Card "./Card.goi"

Window {
	Card {
		width: 300

		Text {
			text: "selam"
		}

		Button {
			label: "Tamam"
		}
	}
}
```

- `$children` is a slot, not an element: it is written bare, takes no
  properties, and only an instance fills it. A slot is written once; a second
  `$children` is an error, because the same children cannot live in two places,
  and a child with an `id` would be declared twice.
- Braces are the instance's: `$children { … }` in a fragment body is an error,
  braces or not, because that shape fills a slot rather than declaring one.
- Children may be anything, including other fragments. They resolve their
  imports in the **file they were written in**.
- Passing children to a fragment with no `$children` is an error, reported where
  the children were written.
- A fragment with a slot and nothing passed still draws, with the slot empty.
- A `Window` cannot declare a slot: the file a program loads has no caller above
  it to fill one, so it is an error rather than a silent hole.

## Named slots

Any `$name` in member position is a slot. `$children` is the unnamed one that
plain children go to:

```goi
// Card.goi

Column {
	$header

	$children

	$footer
}
```

```goi
// Main.goi

Card {
	$header {
		Text {
			text: "Inbox"
		}
	}

	Text {
		text: "The body" // goes to $children
	}

	$footer {
		Button {
			label: "OK"
		}
	}
}
```

- A `$header` in a fragment body declares the slot; `$header { … }` in an
  instance call fills it. Writing the braces in the fragment is an error, with
  the bare form as its hint.
- A slot fill carries elements only: a property written on `$header { … }` is an
  error instead of being ignored, and a bare `$header` at a call outside a
  fragment passes nothing, so it is an error too.
- Passing a slot the fragment does not declare is an error, reported in the
  caller. An empty `$header { }` still counts as filling the slot.
- `len($header)` counts the elements the instance passed, and `0` for a slot
  nothing filled, so `if len($header) > 0 { $header }` hides an empty one.
- Inside a nested fragment call, a bare slot forwards this fragment's children
  to that call — that is how a wrapper passes on what it was given. A
  `$name { … }` there is that call's own argument and is left for it, so the
  outer caller cannot reach into it by accident.

## Ids and instances

An instance that sets `id` namespaces every id inside the fragment, so one
fragment can be used any number of times and each copy keeps its own behaviour:

```goi
Column {
	Card {
		id: first
	}

	Card {
		id: second
	}
}
```

`Card.goi`'s `Text { id: title }` is `first.title` in the first copy and
`second.title` in the second:

```go
first := w.MustByID[*ui.Text]("first.title")
second := w.MustByID[*ui.Text]("second.title")
```

Ids written in the caller — its own children, including the ones it passes to a
slot — are not scoped, because they belong to the caller. An instance without an
`id` scopes nothing, so two such instances still collide.

A design can read a node's property by id, the same way it reads `window.width`:
`width: panel.width`. The id must be declared in the same file.

## Fragments in a loop

A `for` loop asks one fragment for many copies, and each row is a separate
**instance**: its props, its `setup` state, its conditionals and its inline
handlers belong to that row alone.

```goi
// TodoItem.goi
props {
	Title string
}

setup {
	var editing = false
}

Column {
	if editing {
		TextField {
			text:      props.Title
			autoFocus: true
		}
	} else {
		Text {
			text:    props.Title
			onClick: func() { editing = true }
		}
	}
}
```

```goi
for _, todo := range store.Todos.items {
	TodoItem {
		key:   todo.id
		Title: todo.title
	}
}
```

Opening one row leaves its siblings closed, and a handler that reads
`props.Title` reads the title of the row it belongs to. A row the data no
longer names releases its state, so a list that adds and removes rows does not
keep one copy per row it ever held.

A `for` loop that rebuilds its rows (no key, or a changed control arm) builds
new instances, so their setup state starts over.

## Rules

- The import path is relative to the importing file and cannot leave the asset
  container.
- `props.Name` is only valid inside the file that declares it. The entry file
  has nothing to fill it in, so it is an error there.
- A name the `props` block does not declare is an error, with a "did you mean"
  hint.
- A prop's declared type is checked against every property it feeds.
- A slot is written once per fragment. A repeat is an error, because the same
  children cannot be in two places, and a passed child with an `id` would be
  declared twice.
- A slot in a `Window` is an error: the file a program loads has no caller to
  fill it.
- A slot fill passes elements only, and a bare `$name` at a call passes nothing:
  write `$name { … }`.
- `goicheck` and the language server report a file with `props` or a slot as a
  fragment rather than a window.
