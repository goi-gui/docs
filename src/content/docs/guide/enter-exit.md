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
input as soon as `visible` turns `false`; after the picture is gone, the gap
closes over 100ms instead of disappearing in one frame.

If the element becomes visible again halfway through its out, the effect
reverses from the values the screen currently shows instead of jumping back to
the start.

## Making room

In a `Column`, `Row` or `Flex`, the element's layout box opens with its `in` and
closes after its `out`, over 100ms. The effect keeps its own duration; this is
the speed of the room around it. The content is laid out at its full size and
clipped at the moving edge, so the rows around it follow the animation instead
of jumping when the box appears or goes away. The gap next to the element opens
and closes with it, so a list only shifts by the room it actually gained.

A keyed row added after the first frame opens its space the same way, and a row
that leaves keeps its space until the picture is gone, then the gap shrinks. An
`in` with a `delay` keeps the row closed until the delay is over, so a delayed
element does not sit there as an empty box.

A hugging parent (and any `Wrap` run) measures the opened share, so the content
around the box moves with it too. A `Stack` or `Positioned` child takes no room
in the flow, so only its picture animates there. A `Grid` cell keeps its slot
at once; its space animation is not implemented yet.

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
- A `for` loop only animates a removal when its direct child has a `key`: an
  unkeyed loop rebuilds the whole block on every data change and the nodes go
  at once. Replacing a fragment destroys its nodes for the same reason.
- `blur` is parsed and reserved, but the renderer cannot blur one element's own
  picture yet; the checker reports it as not drawn.
