---
title: "SankeyChart"
---

A flow diagram: nodes are placed in columns from sources to sinks, and each
flow is drawn as a curved band whose thickness follows its value.

[All components](/components/)

<p align="center">
  <img src="/img/components/sankeychart-light.png" alt="SankeyChart in light mode" style="max-width:45%; height:auto; margin:0 1%;" />
  <img src="/img/components/sankeychart-dark.png" alt="SankeyChart in dark mode" style="max-width:45%; height:auto; margin:0 1%;" />
</p>

## In a `.goi` file

```goi
SankeyChart {
	id:     funnelFlow
	width:  100%
	height: 320
	values: true

	SankeyLink { from: "Visited"   to: "Signed up" value: 60 }
	SankeyLink { from: "Visited"   to: "Left"      value: 40 }
	SankeyLink { from: "Signed up" to: "Activated" value: 35 }
	SankeyLink { from: "Signed up" to: "Dropped"   value: 25 }
	SankeyLink { from: "Activated" to: "Paid"      value: 20 }
	SankeyLink { from: "Activated" to: "Trial"     value: 15 }
}
```

`SankeyLink` children are authoring data, detached from the tree during build
like `ChartSeries`. Each link names its `from` and `to` node and a positive
`value`; node names are created on first appearance and shared across links.
Nodes are placed left to right by longest-path level (a node after all its
incoming links), one global scale fits the densest column, and each column is
centred vertically. Links must flow to a later level: self-links and links that
do not advance a level are ignored. Node bars use the chart palette in node
order; links take their source node's colour at low opacity.

Labels sit outside the first column on the left and to the right of later
nodes, with the last column using a right gutter. `values: true` appends each
node's total flow (the larger of its incoming and outgoing sums) to its label;
labels ellipsize to fit their gutter. Hovering a node or link shows a tooltip
with its label and value, or `From → To: value` for a link.

Clicking a node selects it and fires `onSelect` with the node's display index;
clicking a link selects it and emits `LinkSelect` with the link's index in the
data list. The selected node or link gets a stronger outline/opacity.

## Go data

Use `SetLinks` for flows that change at runtime; `Links()` returns a copy, and
`OnLinkSelect` subscribes to link clicks:

```go
flow := w.MustByID[*ui.SankeyChart]("funnelFlow")
flow.SetLinks([]ui.SankeyLinkData{
	{From: "Visited", To: "Signed up", Value: 60},
	{From: "Visited", To: "Left", Value: 40},
	{From: "Signed up", To: "Activated", Value: 35},
	{From: "Signed up", To: "Dropped", Value: 25},
})
flow.OnLinkSelect(func(index int) {
	// index is the position in flow.Links()
})
```

`SetLinks` copies the slice, resets hover and selection state, and lays the
chart out again on the next frame. `OnSelect` fires for node clicks with the
node index (`0` is the first node discovered).

## Properties

| Property | Type | Notes |
|---|---|---|
| `textColor` | color | label colour; unset follows the scheme and switches to black or white where its fill needs contrast |
| `values` | bool | append each node's total flow to its label |

The common box properties (`background`, `borderThickness`, `radius`, `padding`,
`width`, `height`, …) apply as on every element. A `SankeyLink` accepts `from`,
`to` and `value` and nothing else beyond common properties.

## Shared behaviour

Every element accepts the [common properties](/guide/common-properties/).
