---
title: "Enter and exit"
sidebar:
  label: "Enter and exit"
---

`in` and `out` describe how an element appears and disappears. They run when
the element's own `visible` flag changes, which covers a Go `SetVisible`, an
`if`/`switch` arm, a store expression and the components that show and hide
themselves, like a popover. A node that is visible when the window first opens
does not animate: the first frame is the state the screen starts in.

```goi
Column {
	in: fade {
		delay:    200ms
		duration: 200ms
	}

	out: fly {
		delay:    0ms
		duration: 200ms
		x:        100
		y:        100
		opacity:  0
	}
}
```

The values describe the far state: `in` starts there and eases to normal,
`out` starts normal and eases there. `in: none` and `out: none` turn an
effect off.

## Effects

| Effect | Parameters | What moves |
|---|---|---|
| `fade` | — | opacity 0 → 1 or 1 → 0 |
| `fly` | `x`, `y` in dp | paint offset, optionally with `opacity` |
| `scale` | `start` (default 0.9) | scale about the element's centre, optionally with `opacity` |
| `slide` | `axis: x` (default) or `y` | the element's own width or height, from the left or top edge, optionally with `opacity` |

Every effect accepts `delay`, `duration` (200ms by default) and `easing`
(`linear`, `ease`, `ease-in`, `ease-out`, `ease-in-out`). The default curve
is `ease-out` for `in` and `ease-in` for `out`. A duration of `0` applies the
change at once.

`fly` and `slide` move the picture, not the layout box: siblings stay where
they are while the element travels. The element's own rounded clip moves with
it; the parent's clip still cuts it at the parent's edge.

## While a node leaves

An outgoing element keeps its box and its picture until the effect ends, so the
content around it does not jump while it is still on screen. It stops taking
input as soon as `visible` turns `false`; when the effect finishes, layout
closes the gap in one step.

If the element becomes visible again halfway through its out, the effect
reverses from the values the screen currently shows instead of jumping back to
the start.

## Composition

The effect's opacity multiplies the element's own `opacity`, and its scale
multiplies the element's own `scale`. A `transition` on the same properties
keeps running; the two compose, so a design rarely needs both.

Native surfaces, such as a `WebView`, cannot be transformed or faded by the
paint pass: their placeholder animates, and the native view follows the
visibility flag.

## Limits

- An effect belongs to the node whose `visible` flag changes. A node nested
  under a hidden ancestor follows the ancestor and does not start its own out.
- Removing a row from a `for` loop (or replacing a fragment) destroys the node,
  so it cannot play an out. Put the effect on an element toggled with
  `visible` or an `if` arm when the removal needs an animation.
- `blur` is parsed and reserved, but the renderer cannot blur one element's own
  picture yet; the checker reports it as not drawn.
