---
title: "Row"
---

Places children left to right.

[All components](/components/)

<div class="goi-demo" style="height: 140px">
  <iframe src="/wasm/components/index.html?component=row" title="Row live example" loading="lazy"></iframe>
</div>

## In a `.goi` file

```goi
Row {
	spacing:        8
	crossAxisAlign: center

	Button {
		label: "Save"
	}

	Button {
		label:   "Cancel"
		variant: text
	}
}
```

## Properties

This is a container: `spacing` and its alias `gap`, `crossAxisAlign` and `mainAxisAlign` are the shared container properties described on [Common properties](/guide/common-properties/#containers-and-spacing).

## From Go

```go
row := w.MustByID[*ui.Row]("actions")
row.Spacing.Set(16)
```

Every element also accepts the [common properties](/guide/common-properties/).
