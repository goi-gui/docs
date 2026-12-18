---
title: "Rectangle"
---

A plain colored box. It has no component behaviour, so it is the cheapest background, scrim or hit area.

[All components](/components/)

<div class="goi-demo" style="height: 168px">
  <iframe src="/wasm/components/index.html?component=rectangle" title="Rectangle live example" loading="lazy"></iframe>
</div>

## In a `.goi` file

```goi
Rectangle {
	background: theme.primary
	radius:     8
	height:     4
}

Rectangle {
	width:      200
	height:     100
	background: theme.surfaceContainerHigh
	radius:     16
	shadow:     0 8 24 4 #00000033
}
```

## Properties

_No component-specific properties._

## From Go

```go
scrim := w.MustByID[*ui.Rectangle]("scrim")
scrim.OnClick(func(ui.ClickEvent) { closeSheet() })
```

`shadow` takes the CSS form, and a `Rectangle` follows its own `radius`, so a
round panel gets a round shadow. See [Shadows](/guide/shadows/).

Every element also accepts the [common properties](/guide/common-properties/).
