---
title: "Column"
---

Stacks children vertically, top to bottom.

[All components](/components/)

<div class="goi-demo" style="height: 140px">
  <iframe src="/wasm/components/index.html?component=column" title="Column live example" loading="lazy"></iframe>
</div>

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
