---
title: "HeatmapChart"
---

A matrix of values painted as coloured cells on a sequential scale, with
optional row and column labels and numbers inside the cells.

[All components](/components/)

<p align="center">
  <img src="/img/components/heatmapchart-light.png" alt="HeatmapChart in light mode" style="max-width:45%; height:auto; margin:0 1%;" />
  <img src="/img/components/heatmapchart-dark.png" alt="HeatmapChart in dark mode" style="max-width:45%; height:auto; margin:0 1%;" />
</p>

## In a `.goi` file

```goi
HeatmapChart {
	id:         activity
	width:      100%
	height:     240
	grid:       true
	axis:       true
	values:     true
	categories: ["Mon", "Tue", "Wed", "Thu", "Fri"]

	ChartSeries {
		label:  "Morning"
		values: [2, 4, 3, 5, 4]
	}

	ChartSeries {
		label:  "Afternoon"
		values: [5, 6, 4, 3, 2]
	}

	ChartSeries {
		label:  "Evening"
		values: [1, 2, 3, 4, 5]
	}
}
```

`categories` name the columns; each `ChartSeries` is one row and its `label`
names that row. Values are coloured from `surfaceContainerHighest` at the low
end to `primary` at the high end. With `min`/`max` left at `0` the colour scale
follows the data's own range; writing either one pins that end of the scale, so
several heatmaps can share a scale. `grid: true` leaves a 2dp gap between cells.
`axis: true` draws row labels on the left and column labels below the matrix,
and `values: true` writes each cell's number when the cell is large enough.

Hovering highlights the cell under the pointer and shows a tooltip with the
row, column and value; clicking selects the cell and emits `onSelect` with its
column index (the hovered row is available as `HoverSeries` from Go). Set data
from Go with `SetData`, the same as any other chart:

```go
heat := w.MustByID[*ui.HeatmapChart]("activity")
heat.SetData(ui.ChartData{
	Categories: []string{"Mon", "Tue", "Wed", "Thu", "Fri"},
	Series: []ui.Series{
		{Label: "Morning", Values: []float64{2, 4, 3, 5, 4}},
		{Label: "Afternoon", Values: []float64{5, 6, 4, 3, 2}},
	},
})
```

## Properties

| Property | Type | Notes |
|---|---|---|
| `categories` | list of strings | column labels |
| `grid` | bool | 2dp gap between cells; `true` by default |
| `axis` | bool | show row and column labels; `true` by default |
| `values` | bool | write cell values; `false` by default |
| `textColor` | color | label colour; unset follows the scheme and switches to black or white where its fill needs contrast |
| `gridColor` | color | overrides the low end of the colour scale; unset uses `surfaceContainerHighest` |
| `min`, `max` | number | pin the ends of the colour scale; `0` follows the data |
| `zoomable` | bool | wheel zoom and drag panning on the category axis; off by default |
| `brushable` | bool | drag across the plot to select a category range and emit `BrushEvent`; off by default |

The common box properties (`background`, `borderThickness`, `radius`, `padding`,
`width`, `height`, …) apply as on every element.

## Shared behaviour

Every element accepts the [common properties](/guide/common-properties/).
