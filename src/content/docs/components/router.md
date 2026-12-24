---
title: "Router"
---

Shows the one page whose path matches the current location. It replaces the
hand-written `if` chain around a store string: the pages are `Route` children,
the location is a property, and Go moves it without rebuilding the tree. The
move can animate.

A window has one Router. It needs no `id`: Go finds it with
`Window.Router()`, and a design calls it as `router` in a property value, a
setup function or an inline event handler, as in `text: router.param("id")` or
`router.push("/users")`.

[All components](/components/)

<div class="goi-demo" style="height: 320px">
  <iframe src="/wasm/components/index.html?component=router" title="Router live example" loading="lazy"></iframe>
</div>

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
			Text { text: router.param("id") }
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
| `swipeDisabled` | bool | `false` by default; blocks the swipe gestures that preview Back and Forward, while the back button and programmatic calls still work |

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

The direction follows the history: a `Push` is a forward move and `Back` steps
to the previous entry while keeping the page it left ahead for `Forward`. A new
`Push` after going back discards those forward entries, as a browser does. The
entering page paints above on a forward move; on Back the leaving page stays
above so the page beneath is revealed as it moves away. Both pages are clipped
by the window and ignore presses while they move, and each node's local clips
move with the page so charts, tables and other clipped content stay masked
correctly. Closed
`DrawerWrapper` panels stay hidden instead of sweeping across the page.

`duration` sets the length; `duration: 0` and `none` both mean a hard cut, and
reduced motion cuts every page move regardless of the animation named.
A Route's own `pageTransition` wins over the Router's, which is how one screen
opens as a modal slide-up while the rest of the app slides. The first frame
does not animate, and a path change that stays on the same Route (a new
`:id`, a new query) updates the page in place instead of animating it.

The design's own `in` and `out` effects do not drive a Route: the Router owns
the page move.

## Swipe navigation and system back

A horizontal drag on the page previews a navigation move:

- Swiping toward the end of the page goes **Forward** (leftwards in an LTR
  window) and swiping back goes **Back** (rightwards in LTR). RTL mirrors both
  directions.
- The configured `pageTransition` follows the finger instead of the clock:
  `slide` tracks the edge exactly, `fade` changes opacity with the drag,
  `zoom` and `slideUp` interpolate their scales and offsets, and the pages
  keep the Back/Forward paint order. A transition driver disabled by `none`,
  `duration: 0`, reduced motion, `swipeDisabled`, or a previous/next entry
  that lands on the same Route is not previewed.
- Releasing past half commits the move and continues the remaining
  transition; a faster flick (about 400 logical px/s) commits or cancels even
  on the other side of the threshold. Cancelling returns both pages to where
  they started.
- Sliders, text selection, horizontal scrollers, `Dismissible` and
  `GestureDetector` pan own their drags first. Otherwise an eligible Router
  takes the gesture before a `DrawerWrapper`; if the Router cannot go that
  way, the swipe falls through to the drawer. An open drawer's scrim still
  consumes its press.
- A `Hero` shared by the two pages follows the same progress. Its source and
  destination copies leave their pages for one flight, which lands exactly when
  the swipe commits and returns to the source when it cancels.

On Android 14+ the system predictive back gesture drives the same preview
through `OnBackAnimationCallback`; on iOS an edge-pan gesture reports its
progress to the app. The system decides when that gesture commits or cancels.
If the next back target is a focused field, an open drawer or the window close,
the existing back behaviour runs instead of a Router preview.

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

The design language gets the same Router as `router` in a property value, a
setup function or an inline event handler:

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

`router` has `push`, `replace`, `replaceAll`, `back`, `forward`, `reset`,
`openURL`, `param` and `query`. `replaceAll` clears the whole navigation stack
and starts it at the given path, which is what sign-out uses. The actions that
take a path (`push`, `replace`, `replaceAll`, `reset`, `openURL`) are written
inside `func() { … }` because an event takes a function value; `back` and
`forward` can be passed as they are. `router.back()` steps to the previous
entry and keeps the page it left for `router.forward()`; a new `router.push`
discards those forward entries. `router.param("id")` and `router.query("tab")`
return the captured route value or query value as a string, or `""` when it is
absent, so property values, setup functions and inline handlers can read them
directly:

```goi
setup {
	func userId() string {
		return router.param("id")
	}
}

Text { text: userId() }
Text { text: router.param("id") }
```

The setup language cannot import the app's Go packages; `router` is the
supported bridge. It runs on the UI goroutine, like every event.

## Matching

A pattern is split on `/` and compared segment by segment. `"users/:id"`
captures one segment under the name `id`, and `"files/*"` takes that segment and
everything after it. The first route that matches the whole path is the one
shown; the others are hidden, so only one page paints and only one is in the
accessibility tree.

The query is not part of matching: `"/users/7?tab=posts"` matches
`/users/:id`. Read a captured parameter with `router.param("id")` and a query
value with `router.query("tab")` in a property value, setup code or an inline
handler; both return `""` when absent and update when the Router navigates.
From Go the same reads are `Router.Param` and `Router.Query`.

## From Go

```go
pages := w.Router() // the window's one Router
pages.Push("/users/" + id) // records history and animates
pages.Replace("/users/" + id) // overwrites the current entry
pages.ReplaceAll("/login") // clears the stack and starts at /login
pages.Param("id")           // "42" for /users/42
pages.Query("tab")          // the query value, or ""

pages.Transition.Set("zoom") // swap the animation at run time
pages.Duration.Set(450 * time.Millisecond)
pages.SwipeDisabled.Set(true) // turn off the drag preview, keep the back button

if pages.Back() { // the previous entry, if there is one
}
pages.Changed.On(func(path string) { log.Print(path) })
```

Writing `pages.Path.Set(loc)` shows that location without touching the history;
`Push` records it. `Back` steps to the previous entry and keeps the page it
left behind for `Forward`; a new `Push` after going back discards those forward
entries, matching a browser. `ReplaceAll` clears the whole stack and starts
again at one path, like `Reset`. `CanBack` and `CanForward` tell a toolbar which
arrows to enable.

The mouse's back and forward side buttons call `Back` and `Forward` on the
first visible router that can move that way, like a browser. Their release is
consumed rather than clicking the control under the pointer. The phone's back
button runs the shared back action: it drops field focus, cancels a drag, closes
a drawer, then calls `Back` on the first visible router with an earlier entry
before closing the window.

`OpenURL` routes a link the app received: an `https` URL contributes its path,
and a custom scheme puts its host first, so `myapp://users/42` shows
`/users/42`. `OpenURL` pushes, like `Push`.
