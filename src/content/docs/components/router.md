---
title: "Router"
---

Shows the one page whose path matches the current location. It replaces the
hand-written `if` chain around a store string: the pages are `Route` children,
the location is a property, and Go moves it without rebuilding the tree. The
move can animate.

A window has **one Router**. It needs no `id`: Go finds it with
`Window.Router()`, and a design's setup and inline handlers call it as
`router.push("/users")`.

[All components](/components/)

<p align="center">
  <img src="/img/components/router-light.png" alt="Router in light mode" style="max-width:45%; height:auto; margin:0 1%;" />
  <img src="/img/components/router-dark.png" alt="Router in dark mode" style="max-width:45%; height:auto; margin:0 1%;" />
</p>

## In a .goi file

```goi
Router {
	id:             pages
	path:           "/users/42"
	pageTransition: slide
	duration:       300ms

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
| `pageTransition` | enum | the animation; `fade` by default |
| `duration` | duration | how long the move runs; `300ms` by default |

`Route` has two properties of its own:

| Property | Type | Notes |
|---|---|---|
| `path` | string | the pattern this page answers; `"*"` by default |
| `pageTransition` | enum | overrides the Router's animation for this page; `inherit` by default |

Both are containers. A `Route` lays its children out like a [Column](/components/column/),
so it takes `spacing` and the rest of the container properties; the matched
route always fills the router, so size properties belong on the page inside it.
Every element also accepts the [common properties](/guide/common-properties/).

## Page transitions

When the active Route changes, the old page and the new page are laid out in the
same box and the move plays; the old page is still part of the layout until its
animation ends, so content does not jump.

| `pageTransition` | What it does |
|---|---|
| `none` | flips pages in one frame |
| `fade` | cross-fades; the default |
| `slide` | the new page enters from the right and the old one leaves to the left; Back mirrors it |
| `slideUp` | the page that owns the move enters from below, or leaves downwards, while the other stays |
| `zoom` | the new page scales up from 92% and fades in; the old one scales up and fades out |
| `fadeThrough` | the old page fades and scales down first, then the new one fades and scales up |

The direction follows the history: a `Push` is a forward move, `Back` reverses
it, and `Forward` goes forward again. The entering page paints above on a
forward move; on Back the leaving page stays above so the page beneath is
revealed as it moves away. Both pages are clipped by the window and ignore
presses while they move.

`duration` sets the length; `duration: 0` and `none` both mean a hard cut, and
reduced motion cuts every page move regardless of the animation named.
A Route's own `pageTransition` wins over the Router's, which is how one screen
opens as a modal slide-up while the rest of the app slides. The first frame
does not animate, and a path change that stays on the same Route (a new
`:id`, a new query) updates the page in place instead of animating it.

The design's own `in` and `out` effects do not drive a Route: the Router owns
the page move.

## The Router handle

There is one Router per window. The checker reports a second one, and the
loader refuses one, so the handle always has one target.

Go:

```go
pages := w.Router()
if pages == nil {
	return fmt.Errorf("the design has no Router")
}
pages.Push("/users")
```

The design language gets the same Router as `router` in a setup function or an
inline event handler:

```goi
setup {
	func openUsers() {
		router.push("/users/42")
	}
}

Button { label: "Open" onClick: openUsers }
Button { label: "Back"  onClick: router.back }
Button {
	label: "Settings"
	onClick: func() { router.replace("/settings") }
}
```

`router` has `push`, `replace`, `back`, `forward`, `reset` and `openURL`. The
actions that take a path (`push`, `replace`, `reset`, `openURL`) are written
inside `func() { … }` because an event takes a function value; `back` and
`forward` can be passed as they are.

The setup language cannot import the app's Go packages; `router` is the
supported bridge. It runs on the UI goroutine, like every event.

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
pages := w.Router() // the window's one Router
pages.Push("/users/" + id) // records history and animates
pages.Replace("/users/" + id) // overwrites the current entry
pages.Param("id")           // "42" for /users/42
pages.Query("tab")          // the query value, or ""

pages.Transition.Set("zoom") // swap the animation at run time
pages.Duration.Set(450 * time.Millisecond)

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
