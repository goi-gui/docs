---
title: "List"
---

A vertical container for `ListItem`s and `MenuItem`s.

[All components](/components/)

<div class="goi-demo" style="height: 164px">
  <iframe src="/wasm/components/index.html?component=list" title="List live example" loading="lazy"></iframe>
</div>

## In a `.goi` file

```goi
List {
	id:      results
	spacing: 4

	ListItem {
		label: "Inbox"
		leadingIcon:  inbox
	}

	ListItem {
		label: "Drafts"
		leadingIcon:  draft
	}
}
```

For rows that come from Go, loop over a store slice; `Store.SetData` rebuilds the
rows when the data changes:

```goi
List {
	id: results

	for _, it := range store.App.items {
		ListItem {
			label: it.label
		}
	}
}
```

## Properties

This is a container: `spacing` and its alias `gap`, `crossAxisAlign` and `mainAxisAlign` are the shared container properties described on [Common properties](/guide/common-properties/#containers-and-spacing).

## From Go

```go
w.Store("App").SetData("items", items)
```

`SetData` rebuilds the rows the loop built, so a refresh cannot stack duplicates.

Every element also accepts the [common properties](/guide/common-properties/).
