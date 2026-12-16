---
title: "CandlestickChart"
---

Open, high, low and close prices as a row of candles: a wick for the period's
range and a body between open and close, coloured by direction.

[All components](/components/)

<p align="center">
  <img src="/img/components/candlestickchart-light.png" alt="CandlestickChart in light mode" style="max-width:45%; height:auto; margin:0 1%;" />
  <img src="/img/components/candlestickchart-dark.png" alt="CandlestickChart in dark mode" style="max-width:45%; height:auto; margin:0 1%;" />
</p>

## In a `.goi` file

```goi
CandlestickChart {
	id:         prices
	width:      100%
	height:     260
	grid:       true
	axis:       true
	categories: ["Mon", "Tue", "Wed", "Thu", "Fri"]

	ChartSeries {
		label:  "Open"
		values: [100, 102, 104, 101, 106]
	}

	ChartSeries {
		label:  "High"
		values: [110, 112, 108, 109, 116]
	}

	ChartSeries {
		label:  "Low"
		values: [95, 99, 100, 98, 103]
	}

	ChartSeries {
		label:  "Close"
		values: [108, 101, 106, 105, 113]
	}
}
```

The first four series are read as
**Open, High, Low, Close**, in that order; a category is one trading period.
Missing high/low/close values fall back to the open and highs/lows are widened
to cover the body, so a shorter series still draws. Values share the normal
chart scale: `min` and `max` can pin the price range when left at `0` the scale
follows the data. A grid and value ticks come from `grid`, the category labels
and price axis from `axis`.

A candle whose close is at or above its open uses the scheme's `primary` role;
a falling candle uses `error`. The body is a slight rounded bar between open and
close, with a one-pixel wick from high to low; a flat period keeps a minimum body
height so it stays visible. Hovering lightens the candle and shows a tooltip
with `O`, `H`, `L` and `C` values; clicking selects the candle and fires
`onSelect` with its category index.

```go
chart := w.MustByID[*ui.CandlestickChart]("prices")
chart.SetData(ui.ChartData{
	Categories: []string{"Mon", "Tue", "Wed", "Thu", "Fri"},
	Series: []ui.Series{
		{Label: "Open", Values: []float64{100, 102, 104, 101, 106}},
		{Label: "High", Values: []float64{110, 112, 108, 109, 116}},
		{Label: "Low", Values: []float64{95, 99, 100, 98, 103}},
		{Label: "Close", Values: []float64{108, 101, 106, 105, 113}},
	},
})
```

## Properties

| Property | Type | Notes |
|---|---|---|
| `categories` | list of strings | period labels along the bottom |
| `grid` | bool | value grid lines; `true` by default |
| `axis` | bool | show value ticks and category labels; `true` by default |
| `textColor` | color | label colour; unset follows the scheme and switches to black or white where its fill needs contrast |
| `gridColor` | color | grid line colour; unset follows the scheme |
| `min`, `max` | number | pin the ends of the price scale; `0` follows the data |
| `zoomable` | bool | wheel zoom and drag panning on the category axis; off by default |
| `brushable` | bool | drag across the plot to select a category range and emit `BrushEvent`; off by default |

The common box properties (`background`, `borderThickness`, `radius`, `padding`,
`width`, `height`, …) apply as on every element.

## Shared behaviour

Every element accepts the [common properties](/guide/common-properties/).
