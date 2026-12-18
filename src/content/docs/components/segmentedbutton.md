---
title: "SegmentedButton"
---

A horizontal set of segments. Contiguous siblings form one group.

[All components](/components/)

<div class="goi-demo" style="height: 140px">
  <iframe src="/wasm/components/index.html?component=segmentedbutton" title="SegmentedButton live example" loading="lazy"></iframe>
</div>

## In a `.goi` file

```goi
SegmentedButton {
	label:   "Day"
	width:   84
	variant: single
}

SegmentedButton {
	label:    "Week"
	width:    84
	variant:  single
	selected: true
}

SegmentedButton {
	label:   "Month"
	width:   96
	variant: single
}
```

## Properties

| Property | Type | Notes |
|---|---|---|
| `label` | string | the main text |
| `leadingIcon` | string | leading Material Symbols ligature |
| `filledIcon` | bool | draws every icon of the element in the filled Material Symbols instance; `false` (default) keeps the outlined one |
| `filledLeadingIcon` | bool | fills only the leading icon; `filledIcon` fills both slots |
| `variant` | enum | `single` (radio behaviour), `multi` (default; each segment toggles) |
| `disabled` | bool | dims the element and blocks input |
| `selected` | bool | active/selection state |

## From Go

```go
seg := w.MustByID[*ui.SegmentedButton]("week")
seg.OnClick(func(ui.ClickEvent) {
	seg.Selected.Set(true)
})
```

Every element also accepts the [common properties](/guide/common-properties/).
