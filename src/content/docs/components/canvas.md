---
title: "Canvas"
---

A box painted by a Go callback. Use it for custom shapes, gauges, plots or
diagrams that are easier to draw than to assemble from rectangles and paths.

[All components](/components/)

<p align="center">
  <img src="/img/components/canvas-light.png" alt="Canvas in light mode" style="max-width:45%; height:auto; margin:0 1%;" />
  <img src="/img/components/canvas-dark.png" alt="Canvas in dark mode" style="max-width:45%; height:auto; margin:0 1%;" />
</p>

## In a `.goi` file

```goi
Canvas {
	id:         chart
	width:      320
	height:     180
	radius:     16
	background: theme.surfaceContainer
}
```

`Canvas` has no properties of its own beyond the common box properties. Give it
a `width` and `height`, or let a [Stack](/components/stack/) or a flex parent
size it; an unpinned canvas in a Column has no intrinsic size. The common
`background`, `borderColor`, `borderThickness`, `radius` and `shadow` paint
around the callback and clip the drawing to the box and its radius.

## Properties

_No component-specific properties._

## From Go

Find the canvas and install a painter. The callback runs on the UI goroutine
whenever the canvas repaints, with coordinates local to the canvas box (origin
at its top-left corner):

```go
chart := w.MustByID[*ui.Canvas]("chart")
chart.SetPainter(func(p ui.Painter) {
	primary := p.Color("primary")
	ink := p.Color("onSurfaceVariant")

	p.Line(20, 150, 300, 150, 2, p.Color("outlineVariant"))
	p.Circle(60, 60, 24, primary)
	p.Arc(240, 90, 36, 0, math.Pi*1.5, 8, primary)
	p.Text("62%", 216, 80, 16, p.Color("onSurface"))
	p.Text("value", 20, 20, 12, ink)

	path := ui.NewDrawPath()
	path.MoveTo(20, 130)
	path.QuadTo(70, 40, 120, 105)
	path.CubicTo(160, 20, 240, 120, 300, 60)
	path.Close()
	p.FillPath(path, 0x6750a433)
	p.StrokePath(path, 2, primary)
})
```

`Painter` methods:

| Method | Draws |
|---|---|
| `Width()`, `Height()` | the canvas box in logical pixels |
| `Color(role)` | a theme role such as `primary` or `surfaceContainer`; follows the active theme and high-contrast scheme, `0` for an unknown role |
| `Rect(x, y, w, h, color)` | a filled rectangle |
| `RoundRect(x, y, w, h, radius, color)` | a filled rounded rectangle |
| `Circle(cx, cy, radius, color)` | a filled circle |
| `Arc(cx, cy, radius, start, end, width, color)` | a ring segment; angles are radians with `0` at 12 o'clock and growing clockwise |
| `Line(x1, y1, x2, y2, width, color)` | a round-capped line segment |
| `Text(text, x, y, size, color)` | one line of normal-weight text with its top-left at `x, y` |
| `TextWidth(text, size)` | the advance width of `Text` in the current font |
| `FillPath(path, color)` | fills a `DrawPath` using the nonzero winding rule |
| `StrokePath(path, width, color)` | strokes a `DrawPath` with round caps and joins |

Colors are `0xRRGGBBAA`, the same form components and `ui.Opaque` use. `Color`
resolves the theme role names a design writes, so custom drawing follows theme
switches and contrast settings instead of hard-coding two palettes.

`ui.NewDrawPath()` builds an outline with `MoveTo`, `LineTo`, `QuadTo`,
`CubicTo` and `Close`, each returning the path so calls chain. Curves are
flattened when painted. Fill uses nonzero winding, so subpaths drawn in the
opposite direction cut holes:

```go
ring := ui.NewDrawPath().
	MoveTo(10, 10).LineTo(90, 10).LineTo(90, 90).LineTo(10, 90).Close().
	MoveTo(30, 30).LineTo(30, 70).LineTo(70, 70).LineTo(70, 30).Close()
p.FillPath(ring, p.Color("primaryContainer"))
```

## Repainting and animation

A property change on the window already schedules a frame. When the painter
reads state that lives outside the node tree, call `Invalidate` to request a
repaint:

```go
var progress float64
chart.SetPainter(func(p ui.Painter) {
	p.Rect(0, 0, p.Width()*progress, 8, p.Color("primary"))
})
w.MustByID[*ui.Slider]("amount").OnChange(func(v float64) {
	progress = v
	chart.Invalidate()
})
```

`App.Tween` is the usual way to animate custom drawing: write the animated value
in the tween callback, then call `chart.Invalidate()`. Reduced motion finishes
tweens immediately, so the same code draws the final state. Wrap the canvas in a
[GestureDetector](/components/gesturedetector/) when the drawing needs pan,
hover or tap input, and update the state from those handlers.

Drawing coordinates are not mirrored in right-to-left windows; flip them in the
painter when the drawing has a reading direction. Path fills are CPU-rasterized
into reusable bitmaps, so a canvas full of very large animated paths trades
quality for frame time; prefer `Rect`, `Circle`, `Line` and `Arc` for shapes
that move every frame. Every element also accepts the
[common properties](/guide/common-properties/).
