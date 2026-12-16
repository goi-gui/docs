---
title: "FunnelChart"
---

Stacked, centred stages whose widths narrow with each value: a conversion
funnel, onboarding drop-off or pipeline snapshot.

[All components](/components/)

<p align="center">
  <img src="/img/components/funnelchart-light.png" alt="FunnelChart in light mode" style="max-width:45%; height:auto; margin:0 1%;" />
  <img src="/img/components/funnelchart-dark.png" alt="FunnelChart in dark mode" style="max-width:45%; height:auto; margin:0 1%;" />
</p>

## In a `.goi` file

```goi
FunnelChart {
	id:         funnel
	width:      100%
	height:     280
	values:     true
	categories: ["Visited", "Signed up", "Activated", "Subscribed"]

	ChartSeries {
		label:  "This month"
		values: [4200, 1850, 760, 290]
	}
}
```

Only the first series is drawn, one stage per category in declaration order.
Each stage's top width is its value's share of the largest value; its bottom
width follows the next stage (clamped so a funnel never widens) and the last
stage tapers to 82% of its own width. Stages are separated by a small gap and
take their colours from the first series' `colors` list (or the theme palette
when none is given), so per-stage colours follow the same rule as a pie chart.

`values: true` adds the stage value and its percentage of the largest value
after the category label; long labels ellipsize to fit the trapezoid. Hovering
highlights a stage and shows its tooltip; clicking selects it and fires
`onSelect` with the stage index. A value of zero or less still occupies its
stage slot but is painted at zero width.

```go
chart := w.MustByID[*ui.FunnelChart]("funnel")
chart.SetData(ui.ChartData{
	Categories: []string{"Visited", "Signed up", "Activated", "Subscribed"},
	Series:     []ui.Series{{Label: "This month", Values: []float64{4200, 1850, 760, 290}}},
})
```

## Properties

| Property | Type | Notes |
|---|---|---|
| `categories` | list of strings | stage labels, in order |
| `values` | bool | write stage value and percentage inside the stage |
| `textColor` | color | label colour; unset follows the scheme and switches to black or white where its fill needs contrast |

The common box properties (`background`, `borderThickness`, `radius`, `padding`,
`width`, `height`, …) apply as on every element.

## Shared behaviour

Every element accepts the [common properties](/guide/common-properties/).
