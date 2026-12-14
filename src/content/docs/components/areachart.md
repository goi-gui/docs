---
title: "AreaChart"
---

A line chart with the space under each line filled, which reads as a total
rather than a trend.

[All components](/components/)

<p align="center">
  <img src="/img/components/areachart-light.png" alt="AreaChart in light mode" style="max-width:45%; height:auto; margin:0 1%;" />
  <img src="/img/components/areachart-dark.png" alt="AreaChart in dark mode" style="max-width:45%; height:auto; margin:0 1%;" />
</p>

## In a `.goi` file

```goi
AreaChart {
	id:      costs
	width:   100%
	height:  240
	stacked: true
	legend:  true
}
```

## A stack

`stacked: true` shows the total of the series, with each band filled down to the
series under it:

```go
area := w.MustByID[*ui.AreaChart]("costs")
area.SetData(ui.ChartData{
	Categories: []string{"Jan", "Feb", "Mar"},
	Series: []ui.Series{
		{Label: "Hosting", Values: []float64{4, 5, 6}},
		{Label: "People", Values: []float64{8, 9, 8}},
	},
})
```

## Properties

| Property | Type | Notes |
|---|---|---|
| `grid` | bool | value lines behind the series; `true` by default |
| `axis` | bool | the value and category labels; `true` by default |
| `legend` | bool | a key for the series; off by default |
| `categories` | list | the labels along the value axis: `["Jan", "Feb", "Mar"]`; empty falls back to numbers |
| `textColor` | color | every label the chart writes: axis ticks, categories, values, the legend, the gauge number; unset follows the scheme |
| `gridColor` | color | the value lines, a radar's rings and spokes, the gauge's track; unset follows the scheme |
| `values` | bool | the value written at each point; off by default |
| `points` | bool | a dot at each value |
| `smooth` | bool | a curve instead of straight segments |
| `stacked` | bool | add the series and fill each band down to the one below it |
| `min`, `max` | number | pin the value scale; `0` follows the data |
| `zoomable` | bool | wheel zoom and drag panning on the category axis; off by default |
| `brushable` | bool | drag across the plot to select a category range and emit `BrushEvent`; off by default |

The rest of the surface is the common box: `background`, `borderThickness`,
`borderColor`, `radius`, `padding` and the rest of the
[common properties](/guide/common-properties/).

## Events

A press fires `onSelect` with the point's index, and the hover reports through
`onHover` with the point under the pointer or `-1`:

```goi
store App {
	onPick  func(index int)
	onHover func(index int)
}
```

```goi
AreaChart {
	onSelect: store.App.onPick
	onHover:  store.App.onHover
}
```

## The data

`ChartData` and `Series` are shared by every chart, so the table on the
[LineChart](/components/linechart/#the-data) page applies here too. Hover, click, the
tooltip and `onSelect`/`onHover` work the same way on every kind.
