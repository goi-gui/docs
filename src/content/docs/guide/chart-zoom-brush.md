---
title: "Chart zoom and brush"
---

Cartesian charts with a category axis — `LineChart`, `AreaChart`, `BarChart`,
`ScatterChart`, `CandlestickChart` and `HeatmapChart` — can zoom, pan and brush
their category window. Pie, radar, gauge, funnel, treemap and Sankey charts
ignore these props.

```goi
LineChart {
	id:        revenue
	width:     100%
	height:    280
	zoomable:  true
	brushable: true
	categories: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"]
	ChartSeries { label: "2026" values: [12, 18, 15, 22, 19, 24] }
}
```

## Zooming and panning

With `zoomable: true`, the mouse wheel over the plot zooms the visible category
window in or out around the category under the pointer. A notch toward the
chart zooms in; zooming out stops at the full range and then lets the page
scroll. The window never gets smaller than two categories; charts with fewer
than three categories ignore zoom.

While zoomed, dragging horizontally across the plot pans the window; a drag that
leaves the plot clamps at the data edges. A click without movement still selects
the point under it. Zooming changes layout, axes, bars, candles and hit-testing
alike: every visible index refers to the current window, and `CategoryCount()`
is the visible count.

```go
chart := w.MustByID[*ui.LineChart]("revenue")
lo, hi := chart.ZoomRange()        // original category indexes [lo, hi)
chart.SetZoomRange(2, 5)           // show Mar..May
chart.ResetZoom()                  // show everything
zoomed := chart.Zoomed()
total := chart.TotalCategories()   // before zoom
orig := chart.OriginalCategory(0)  // visible index 0 -> original index
```

`SetZoomRange(lo, hi)` clamps to the data; giving the whole range clears the
zoom. `OnSelect` and `HoverPoint` report visible indexes while zoomed, so a
clicked point always matches the bars or points on screen; use
`OriginalCategory(visible)` to read the original category.

## Brushing

With `brushable: true`, dragging across the plot paints a tinted band and
selects an inclusive **original** category range. Releasing the pointer emits
`OnBrush` with `(lo, hi)` low first:

```go
chart.OnBrush(func(lo, hi int) {
	// lo..hi are indexes into chart.Categories / Data series values
})
```

The brush band is drawn behind the series (over the cells on a heatmap) and is
clamped to the visible range when zoomed. A click that does not move still
selects a point. If a chart has both `brushable` and `zoomable`, dragging
inside the plot brushes; pan while zoomed is available on charts that do not set
`brushable`, or drag from a point outside the plot's category band.

`BrushSelection()` returns the current `(lo, hi, ok)`; `SetBrushRange(lo, hi)`
sets or clears it without firing the event; `ClearBrush()` removes it. Right
or middle mouse buttons do not brush, and touch drags behave like a primary
drag.

## Limits

Zoom affects the category axis only; the value axis keeps the data's full range
(or `min`/`max`) and rescales to the visible points. Zoom and panning are
immediate, with no kinetic fling or animated zoom. Brush handles, numeric range
labels and a reset button are up to the app; call `ResetZoom()` or
`ClearBrush()` from Go. `HeatmapChart` zooms columns while its series rows stay
put.
