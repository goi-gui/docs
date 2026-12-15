---
title: "Timeline"
---

A vertical feed of events: each `TimelineItem` has a marker on a rail, an
optional time above its title and optional supporting text. Use it for activity
logs, delivery tracking, audits or changelogs.

[All components](/components/)

<p align="center">
  <img src="/img/components/timeline-light.png" alt="Timeline in light mode" style="max-width:45%; height:auto; margin:0 1%;" />
  <img src="/img/components/timeline-dark.png" alt="Timeline in dark mode" style="max-width:45%; height:auto; margin:0 1%;" />
</p>

## In a `.goi` file

```goi
Timeline {
	id:    activity
	width: 100%

	TimelineItem {
		time:       "09:00"
		label:      "Build started"
		supporting: "main · commit 4f2a1c"
		icon:       "rocket_launch"
	}

	TimelineItem {
		label:      "Tests passed"
		supporting: "128 tests in 12s"
		icon:       "check_circle"
	}

	TimelineItem {
		label:      "Deploy failed"
		supporting: "Retrying in 5 minutes"
		icon:       "error"
		error:      true
	}
}
```

The rail connects consecutive item markers and is drawn behind them. Without an
`icon` the marker is a small filled dot; with one it is a tinted 24dp circle
holding the glyph. `color` changes the marker tint (and icon); `error: true`
uses the error role for the marker and title. `Timeline.lineColor` overrides the
rail colour for the whole feed. On a right-to-left window the rail and text
mirror together.

## Properties

### Timeline

| Property | Type | Default | Notes |
|---|---|---|---|
| `lineColor` | color | scheme `outlineVariant` | colour of the vertical rail |

### TimelineItem

| Property | Type | Default | Notes |
|---|---|---|---|
| `time` | string | — | small line above the title |
| `label` | string | — | event title |
| `supporting` | string | — | secondary line under the title |
| `icon` | string | — | Material Symbols glyph in the marker; omitted draws a dot |
| `color` | color | scheme `primary` | marker/icon tint |
| `error` | bool | `false` | error role on the marker and title |

Text lines are single-line and ellipsize when the feed is narrow.

## From Go

A `TimelineItem` accepts a normal click handler, so rows can open details:

```go
item := w.MustByID[*ui.TimelineItem]("buildRow")
item.OnClick(func(ui.ClickEvent) { showBuildDetails() })
```

React to data with the ordinary store and loop tools: keep the events in a
slice and use `for ... range` with `TimelineItem` children, or find an item by
id and update its `label`, `time` or `supporting` properties from Go.

Every element also accepts the [common properties](/guide/common-properties/).
