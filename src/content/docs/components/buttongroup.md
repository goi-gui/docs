---
title: "ButtonGroup"
---

A row of related buttons that share one shape and one gap.

[All components](/components/)

<div class="goi-demo" style="height: 140px">
  <iframe src="/wasm/components/index.html?component=buttongroup" title="ButtonGroup live example" loading="lazy"></iframe>
</div>

## In a `.goi` file

```goi
ButtonGroup {
	spacing: 8

	Button {
		label:   "Day"
	}

	Button {
		label:   "Week"
	}
}
```

## Properties

This is a container: `spacing` and its alias `gap`, `crossAxisAlign` and `mainAxisAlign` are the shared container properties described on [Common properties](/guide/common-properties/#containers-and-spacing).

## From Go

```go
group := w.MustByID[*ui.ButtonGroup]("group")
group.Spacing.Set(12)
```

Every element also accepts the [common properties](/guide/common-properties/).
