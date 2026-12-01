---
title: "Column"
---

Stacks children vertically, top to bottom.

[All components](/components/)

<p align="center">
  <img src="/img/components/column-light.png" alt="Column in light mode" style="max-width:45%; height:auto; margin:0 1%;" />
  <img src="/img/components/column-dark.png" alt="Column in dark mode" style="max-width:45%; height:auto; margin:0 1%;" />
</p>

## In a `.goi` file

```goi
Column {
	spacing:        12
	padding:        16
	crossAxisAlign: stretch

	Text {
		text: "Title"
		role: "titleMedium"
	}

	Text {
		text: "Body"
		role: "bodyMedium"
	}
}
```

## Properties

This is a container: `spacing` and its alias `gap`, `crossAxisAlign` and `mainAxisAlign` are the shared container properties described on [Common properties](/guide/common-properties/#containers-and-spacing).

## From Go

A column is also the usual list: a `for … range` over a store slice, which
`Store.SetData` rebuilds when the data changes.

```goi
Column {
	id:      list
	spacing: 8

	for _, it := range store.App.items {
		ListItem {
			label: it.label
		}
	}
}
```

```go
w.Store("App").SetData("items", items)
```

Every element also accepts the [common properties](/guide/common-properties/).
