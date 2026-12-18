---
title: "FAB"
---

The floating action button: the primary action of a page.

[All components](/components/)

<div class="goi-demo" style="height: 140px">
  <iframe src="/wasm/components/index.html?component=fab" title="FAB live example" loading="lazy"></iframe>
</div>

## In a `.goi` file

```goi
FAB {
	icon: add
}

FAB {
	icon:    edit
	label:   "Compose"
	variant: extended
}

FAB {
	icon: add
	size: 40
}
```

## Properties

| Property | Type | Notes |
|---|---|---|
| `label` | string | the main text |
| `icon` | string | leading Material Symbols ligature |
| `filledIcon` | bool | draws every icon of the element in the filled Material Symbols instance; `false` (default) keeps the outlined one |
| `variant` | enum | `primary` (default), `secondary`, `tertiary`; `small` or `large` for the size; `extended` with a `label` |
| `disabled` | bool | dims the element and blocks input |

## From Go

```go
fab := w.MustByID[*ui.FAB]("compose")
fab.OnClick(func(ui.ClickEvent) { openEditor() })
```

Every element also accepts the [common properties](/guide/common-properties/).
