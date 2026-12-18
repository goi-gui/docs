---
title: "Positioned"
---

Anchors a child inside a Stack. Only valid as a direct child of `Stack`.

[All components](/components/)

<div class="goi-demo" style="height: 248px">
  <iframe src="/wasm/components/index.html?component=positioned" title="Positioned live example" loading="lazy"></iframe>
</div>

## In a `.goi` file

```goi
Stack {
	height: 200

	Positioned {
		left: 16
		top:  16

		Card {
			label: "Top left"
			width: 160
		}
	}

	Positioned {
		right:  16
		bottom: 16

		Chip {
			label: "Bottom right"
		}
	}
}
```

## Properties

| Property | Type | Notes |
|---|---|---|
| `left` | number | distance from the stack's left edge; `nil` is auto, and a negative value sits outside the edge |
| `top` | number | distance from the stack's top edge; `nil` is auto |
| `right` | number | anchor to the right edge; `nil` is auto |
| `bottom` | number | anchor to the bottom edge; `nil` is auto |
| `translateX` | number | post-anchor horizontal shift, for enter/exit motion |
| `translateY` | number | post-anchor vertical shift |

## From Go

```go
frame := w.MustByID[*ui.Positioned]("drawer")
frame.TranslateX.Set(-320)
slide := app.Animate(&frame.TranslateX, 0, 250*time.Millisecond, ui.Emphasized)
slide.Stop() // and it can chain with .Then(d, ease, fn)
```

An edge is a plain property on the node, so Go clears it with
`frame.Left.Clear()` (auto) and writes a negative offset with
`frame.Left.Set(-8)`.

Every element also accepts the [common properties](/guide/common-properties/).
