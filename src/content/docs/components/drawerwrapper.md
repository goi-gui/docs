---
title: "DrawerWrapper"
---

Wraps content with up to two drawer panels: `$leading` slides in from one edge
and `$trailing` from the other, both over or beside the content. Only one
drawer is open at a time. A horizontal swipe follows the finger, a release
snaps open or closed, and while open the scrim (on by default) dims and blocks
the content underneath.

[All components](/components/)

<p align="center">
  <img src="/img/components/drawerwrapper-light.png" alt="DrawerWrapper in light mode" style="max-width:45%; height:auto; margin:0 1%;" />
  <img src="/img/components/drawerwrapper-dark.png" alt="DrawerWrapper in dark mode" style="max-width:45%; height:auto; margin:0 1%;" />
</p>

## In a `.goi` file

```goi
Window {
	title: "My App"

	DrawerWrapper {
		id:      drawer
		mode:    overlay  // overlay (default) | push | resize
		scrim:   true     // dim and block the content while open
		reverse: false    // swap the sides of leading and trailing

		$leading {
			NavigationDrawer {
				label: "Categories"
				width: 300

				NavigationItem { label: "Home" leadingIcon: home selected: true }
				NavigationItem { label: "Search" leadingIcon: search }
			}
		}

		$trailing {
			NavigationDrawer {
				label: "Filters"
				width: 260

				NavigationItem { label: "All" leadingIcon: filter_list selected: true }
				NavigationItem { label: "Active" leadingIcon: check_circle }
			}
		}

		Column {
			width:  100%
			height: 100%

			Text { text: "Content goes here" }
		}
	}
}
```

Each slot takes elements only and is written at most once; both are optional.
In a left-to-right window `$leading` sits on the left and opens by sliding
left-to-right, while `$trailing` sits on the right and opens right-to-left.
In a right-to-left window they mirror; `reverse: true` swaps their physical
sides in either direction.

A panel takes its width from what is written in its slot: a declared `width`
wins, otherwise its natural width (`NavigationDrawer` is 360dp), clamped to the
wrapper. It fills the wrapper's height. The content children lay out like a
`Stack`, each filling the wrapper unless it declares its own size.

A swipe right on the content opens the panel on the left edge, and a swipe left
opens the panel on the right edge. Dragging an open drawer back toward its edge
closes it. Opening the other side while one is open first closes the open drawer
and then opens the requested side. Inner controls that own horizontal drags —
sliders, text selection, horizontal scrollers — keep the gesture instead. A
release past half opens or closes with a 250ms slide; reduced motion applies the
result at once.

`mode` decides how the drawer moves the content. `overlay` (the default)
leaves the content in place and slides the drawer over it. `push` translates
the content by the drawer's visible width, like `translateX`, without resizing
it. `resize` narrows the content's width by the visible width of the drawer, so
the remaining content reflows beside it.

`scrim` defaults to `true`. While the drawer is open or opening and the scrim is
on, it dims the content and blocks presses to it. Releasing a press on the scrim
closes the drawer, and dragging on the scrim toward the drawer's edge follows
the finger like dragging the panel itself. With `scrim: false` there is no dim
and the content stays interactive, in every mode. Pressing Escape or the Android
back button closes the drawer. `swipeDisabled: true` blocks only the swipe
gestures that open or close a drawer; programmatic calls, the scrim tap and
Escape still work. A hidden, empty or zero-width panel is treated as absent: it
cannot open and never blocks the content.

## Properties

| Property | Type | Notes |
|---|---|---|
| `open` | bool | target state; `false` by default |
| `reverse` | bool | `false` by default; swaps the sides of `$leading` and `$trailing` |
| `mode` | enum | `overlay` (default) slides over; `push` translates; `resize` narrows the content |
| `scrim` | bool | `true` by default; dims and blocks the content while open, and a tap closes the drawer |
| `swipeDisabled` | bool | `false` by default; blocks swipe gestures that open or close the drawer |
| `onToggle` | event | fires with the new state after a user gesture settles |
| `onToggleLeading` | event | fires when the user changes the leading side |
| `onToggleTrailing` | event | fires when the user changes the trailing side |

The side events receive the new open state:

```goi
store App {
	onLeading  func(value bool)
	onTrailing func(value bool)
}

DrawerWrapper {
	onToggleLeading:  store.App.onLeading
	onToggleTrailing: store.App.onTrailing
	$leading { Column { width: 200 height: 100% } }
	$trailing { Column { width: 200 height: 100% } }
	Column { width: 100% height: 100% }
}
```

## From Go

```go
drawer := w.MustByID[*ui.DrawerWrapper]("drawer")
drawer.Open()                    // active drawer, or leading when none is active
drawer.Close()
drawer.Toggle()
drawer.OpenLeading()
drawer.ToggleLeading()
drawer.OpenTrailing()
drawer.ToggleTrailing()
drawer.ActiveSide()              // "leading", "trailing" or ""
if drawer.IsOpen() {
	// ...
}
drawer.Mode.Set("push")          // "overlay", "push" or "resize"
drawer.Scrim.Set(false)          // keep the content interactive while open
drawer.Reverse.Set(true)         // swap the leading and trailing sides
drawer.SwipeDisabled.Set(true)   // block swipe open/close
drawer.OnToggle(func(open bool) {
	// keep app state in step after a swipe, scrim tap or Escape
})
drawer.OnToggleLeading(func(open bool) {
	// the user opened or closed the leading drawer
})
drawer.OnToggleTrailing(func(open bool) {
	// the user opened or closed the trailing drawer
})
```

The `open` property can also be driven by a design expression; a change slides
the active drawer to the new state. `Open`, `Close`, `Toggle` and the side
methods animate the same way. Every element also accepts the
[common properties](/guide/common-properties/).
