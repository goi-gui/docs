---
title: "Skeleton"
---

A placeholder for content that has not arrived: a rounded block with an animation
that says "loading". It stands in for a line of text, a card or a whole list
while the data loads, so the page keeps its shape instead of jumping. `variant`
picks the animation: `shimmer` sweeps a highlight band across the block, `pulse`
breathes the whole block.

[All components](/components/)

<p align="center">
  <img src="/img/components/skeleton-light.gif" alt="Skeleton in light mode" style="max-width:45%; height:auto; margin:0 1%;" />
  <img src="/img/components/skeleton-dark.gif" alt="Skeleton in dark mode" style="max-width:45%; height:auto; margin:0 1%;" />
</p>

## In a `.goi` file

```goi
Column {
	spacing: 8

	Skeleton {
		width:  320
		height: 16
	}

	Skeleton {
		width:  240
		height: 16
	}

	// A card: the radius is the common box property, and the sweep can stop.
	Skeleton {
		width:    320
		height:   120
		radius:   16
		animated: false
	}

	// A breathing block instead of a sweep.
	Skeleton {
		width:   320
		height:  16
		variant: pulse
	}
}
```

## Properties

| Property | Type | Notes |
|---|---|---|
| `variant` | enum | `shimmer` (default) sweeps a band; `pulse` breathes the block |
| `color` | color | the block's colour; defaults to `surfaceContainerHighest` |
| `highlight` | color | the `shimmer` band; defaults to a lighter shade of `color` |
| `animated` | bool | the animation; `false` draws the block still, which is what a screenshot or a reduced-motion build wants |

Size, radius and opacity are the common box properties: `width`, `height`,
`radius`, `radiusTop`/`radiusBottom` and the rest. Sizes smaller than the text
that will replace them keep the page from moving when the content arrives, which
is the point of the component.

The animation is drawn from the frame clock, so it costs no timer and no
goroutine, and a hidden `Skeleton` stops drawing frames. One cycle takes 1.4s:
`shimmer` sweeps a band a third of the width across the block, so a column of
blocks reads as one page loading; `pulse` fades the block towards the surface
behind it and back, which suits a card that should not draw the eye.

## From Go

```go
sk := w.MustByID[*ui.Skeleton]("body")
sk.Color.Set(0xE7E0ECFF)
sk.Highlight.Set(0xFFFFFFFF)
sk.Variant.Set("pulse") // or "shimmer", the default
sk.Animated.Set(false)  // a still block, for a screenshot or a slow machine
```

The usual switch is to hide the placeholder and show the real node when the
data arrives, which is one property on each side of a `Stack`:

```go
sk.SetVisible(false)
w.MustByID[*ui.Column]("loaded").SetVisible(true)
```

Every element also accepts the [common properties](/guide/common-properties/).
