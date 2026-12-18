---
title: "Card"
---

A Material 3 surface that groups related content.

[All components](/components/)

<div class="goi-demo" style="height: 140px">
  <iframe src="/wasm/components/index.html?component=card" title="Card live example" loading="lazy"></iframe>
</div>

## In a `.goi` file

```goi
Card {
	label:      "Elevated"
	supporting: "Surface container low"
	variant:    elevated
	width:      240
}

Card {
	variant: filled
	width:   240
	height:  88
}
```

## Properties

| Property | Type | Notes |
|---|---|---|
| `label` | string | the main text |
| `supporting` | string | secondary line under the label |
| `variant` | enum | `elevated` (default), `filled`, `outlined` |
| `disabled` | bool | dims the element and blocks input |

This is a container: `spacing` and its alias `gap`, `crossAxisAlign` and `mainAxisAlign` are the shared container properties described on [Common properties](/guide/common-properties/#containers-and-spacing).

## From Go

```go
card := w.MustByID[*ui.Card]("summary")
card.Label.Set("3 results")
card.OnClick(func(ui.ClickEvent) { open(3) })
```

Every element also accepts the [common properties](/guide/common-properties/).
