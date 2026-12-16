---
title: "TreemapChart"
---

Rectangles whose areas are proportional to their values, packed with a
squarified layout so tiles stay readable instead of becoming thin strips.

[All components](/components/)

<p align="center">
  <img src="/img/components/treemapchart-light.png" alt="TreemapChart in light mode" style="max-width:45%; height:auto; margin:0 1%;" />
  <img src="/img/components/treemapchart-dark.png" alt="TreemapChart in dark mode" style="max-width:45%; height:auto; margin:0 1%;" />
</p>

## In a `.goi` file

```goi
TreemapChart {
	id:         storage
	width:      100%
	height:     260
	grid:       true
	values:     true
	categories: ["Media", "Documents", "Apps", "Cache"]

	ChartSeries {
		label:  "Storage"
		values: [48, 22, 18, 12]
		colors: [theme.primary, theme.tertiary, theme.secondary, theme.primaryContainer]
	}
}
```

Only the first series is drawn, one tile per category in `categories` order.
Positive values share the chart area proportionally; zero and negative values
leave their tile empty. The squarified layout sorts the tiles by area while
laying them out, so the largest tile sits in a corner and the rest keep
near-square shapes. `grid: true` leaves a 2dp gap between tiles (the default);
without it the tiles touch.

Tile colours come from the first series' `colors` list (or the theme palette)
just like pie slices. Labels sit in the top-left of each tile, ellipsized to fit;
`values: true` adds the tile's number on a second line when the tile is tall
enough. Hovering lightens the tile and shows its tooltip; clicking selects it
and fires `onSelect` with the tile index.

```go
chart := w.MustByID[*ui.TreemapChart]("storage")
chart.SetData(ui.ChartData{
	Categories: []string{"Media", "Documents", "Apps", "Cache"},
	Series:     []ui.Series{{Label: "Storage", Values: []float64{48, 22, 18, 12}}},
})
```

## Properties

| Property | Type | Notes |
|---|---|---|
| `categories` | list of strings | tile labels, in order |
| `grid` | bool | 2dp gap between tiles; `true` by default |
| `values` | bool | write each tile's value under its label when it fits |
| `textColor` | color | label colour; unset follows the scheme and switches to black or white where its fill needs contrast |

The common box properties (`background`, `borderThickness`, `radius`, `padding`,
`width`, `height`, …) apply as on every element.

## Shared behaviour

Every element accepts the [common properties](/guide/common-properties/).
