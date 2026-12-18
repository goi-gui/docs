---
title: "Stack"
---

Overlays children on top of each other, last child on top. It is the base for dialogs, scrims and badges.

[All components](/components/)

<div class="goi-demo" style="height: 420px">
  <iframe src="/wasm/components/index.html?component=stack" title="Stack live example" loading="lazy"></iframe>
</div>

## In a `.goi` file

```goi
Stack {
	flex: 1

	Rectangle {
		background: theme.surfaceContainer
		radius:     16
	}

	Positioned {
		right:  12
		bottom: 12

		FAB {
			icon: edit
		}
	}
}
```

## Properties

| Property | Type | Notes |
|---|---|---|
| `crossAxisAlign` | enum | `start`, `center`, `end`, `stretch`; horizontal placement |
| `mainAxisAlign` | enum | `start`, `center`, `end`, `stretch`; vertical placement |

## From Go

```go
stack := w.MustByID[*ui.Stack]("overlay")
sheet, err := w.ByID[*ui.Positioned]("sheet")
if err == nil {
	sheet.SetVisible(true)
}
```

Every element also accepts the [common properties](/guide/common-properties/).
