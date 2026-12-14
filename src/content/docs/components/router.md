---
title: "Router"
---

Shows the one page whose path matches the current location. It replaces the
hand-written `if` chain around a store string: the pages are `Route` children,
the location is a property, and Go moves it without rebuilding the tree.

[All components](/components/)

## In a .goi file

```goi
Router {
	id:   pages
	path: "/users/42"

	Route {
		path: "/"

		Column {
			width:   100%
			height:  100%
			padding: 16
			Text { text: "Home" }
		}
	}

	Route {
		path: "/users/:id"

		Column {
			width:   100%
			height:  100%
			padding: 16
			Text { text: "One user" }
		}
	}

	Route {
		path: "/files/*"

		Column {
			width:   100%
			height:  100%
			padding: 16
			Text { text: "A file or a folder" }
		}
	}
}
```

A route's content is ordinary elements, so a page can live in its own fragment
and be imported like any other child.

## Properties

| Property | Type | Notes |
|---|---|---|
| `path` | string | the location being shown, query included; `"/"` by default |

`Route` has one property of its own:

| Property | Type | Notes |
|---|---|---|
| `path` | string | the pattern this page answers; `"*"` by default |

Both are containers. A `Route` lays its children out like a [Column](/components/column/),
so it takes `spacing` and the rest of the container properties; the matched
route always fills the router, so size properties belong on the page inside it.
Every element also accepts the [common properties](/guide/common-properties/).

## Matching

A pattern is split on `/` and compared segment by segment. `"users/:id"`
captures one segment under the name `id`, and `"files/*"` takes that segment and
everything after it. The first route that matches the whole path is the one
shown; the others are hidden, so only one page paints and only one is in the
accessibility tree.

The query is not part of matching: `"/users/7?tab=posts"` matches
`/users/:id`. Read it from Go with `Query`; the design language has no
function call, so a captured parameter is read from Go with `Param`.

## From Go

```go
pages := w.MustByID[*ui.Router]("pages")
pages.Push("/users/" + id) // records history
pages.Replace("/users/" + id) // overwrites the current entry
pages.Param("id")           // "42" for /users/42
pages.Query("tab")          // the query value, or ""

if pages.Back() { // the previous entry, if there is one
}
pages.Changed.On(func(path string) { log.Print(path) })
```

Writing `pages.Path.Set(loc)` shows that location without touching the history;
`Push` is the one that records it. `Reset` starts a fresh history, which is what
a sign-in or a sign-out does. `CanBack` and `CanForward` tell a toolbar which
arrows to enable.

The phone's back button and the desktop Back action call `Back` on the first
visible router that has an earlier entry, so leaving a page does not close the
app. A focused field still takes the first back press to drop focus.

`OpenURL` routes a link the app received: an `https` URL contributes its path,
and a custom scheme puts its host first, so `myapp://users/42` shows
`/users/42`. `OpenURL` pushes, like `Push`.
