---
title: "ScatterChart"
---

One dot per value, with no line between them, for showing how a set of points
sits against a scale.

[All components](/components/)

<div class="goi-demo" style="height: 288px">
  <iframe src="/wasm/components/index.html?component=scatterchart" title="ScatterChart live example" loading="lazy"></iframe>
</div>

## In a `.goi` file

```goi
ScatterChart {
	id:     latency
	width:  100%
	height: 240
	points: true
}
```

## Properties

| Property | Type | Notes |
|---|---|---|
| `grid` | bool | value lines behind the dots; `true` by default |
| `axis` | bool | the value and category labels; `true` by default |
| `legend` | bool | a key for the series; off by default |
| `categories` | list | the labels along the value axis: `["Jan", "Feb", "Mar"]`; empty falls back to numbers |
| `textColor` | color | label colour; unset follows the scheme and switches to black or white where its fill needs contrast |
| `gridColor` | color | the value lines, a radar's rings and spokes, the gauge's track; unset follows the scheme |
| `points` | bool | draw the dots; `true` by default |
| `values` | bool | the value written beside each dot; off by default |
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
ScatterChart {
	onSelect: store.App.onPick
	onHover:  store.App.onHover
}
```

## The data

`ChartData` and `Series` are shared by every chart, so the table on the
[LineChart](/components/linechart/#the-data) page applies here too. Hover, click, the
tooltip and `onSelect`/`onHover` work the same way on every kind.
