---
title: "Chip"
---

A compact, rounded element for filters, inputs, suggestions and tags.

[All components](/components/)

<div class="goi-demo" style="height: 140px">
  <iframe src="/wasm/components/index.html?component=chip" title="Chip live example" loading="lazy"></iframe>
</div>

## In a `.goi` file

```goi
Chip {
	label: "Assist"
	leadingIcon:  event
}

Chip {
	label:    "Filter"
	variant:  filter
	selected: true
}

Chip {
	label:   "Input"
	variant: input
}

Chip {
	label:   "Suggestion"
	variant: suggestion
}

Chip {
	label:        "Tag"
	trailingIcon: close
}
```

## Properties

| Property | Type | Notes |
|---|---|---|
| `label` | string | the main text |
| `leadingIcon` | string | leading Material Symbols ligature |
| `trailingIcon` | string | trailing Material Symbols ligature |
| `filledIcon` | bool | draws every icon of the element in the filled Material Symbols instance; `false` (default) keeps the outlined one |
| `filledLeadingIcon` | bool | fills only the leading icon; `filledIcon` fills both slots |
| `filledTrailingIcon` | bool | fills only the trailing icon; `filledIcon` fills both slots |
| `variant` | enum | `assist` (default), `filter`, `input`, `suggestion` |
| `disabled` | bool | dims the element and blocks input |
| `selected` | bool | active/selection state; shows a check in place of the leading icon |
| `labelColor` | color | the label's colour; unset follows the variant's content colour |
| `leadingIconColor` | color | the leading glyph's colour, including the check a selected chip shows |
| `trailingIconColor` | color | the trailing glyph's colour |

The chip's outline is the design's to change: `borderThickness: 0` removes it,
and a thickness with `borderColor` replaces it. A thickness alone restyles the
outline the chip already draws, so `borderThickness: 2` is a thicker chip rather
than no chip border.

## From Go

```go
chip := w.MustByID[*ui.Chip]("filter")
chip.OnClick(func(ui.ClickEvent) {
	chip.Selected.Set(!chip.Selected.Get())
})
```

A chip is 32dp tall and pads 16dp at each end. A leading icon (or the check a
selected chip shows instead) sits 8dp from the edge with an 8dp gap, and a
`trailingIcon` costs the same on the other side, so the label box always ends
inside the pill. Selecting a chip therefore relayouts it: the check needs the
same room an icon does.

Every element also accepts the [common properties](/guide/common-properties/).
