---
title: "Badge"
---

A small count or status dot, usually overlaid on an icon with `Positioned` or `Stack`.

[All components](/components/)

<div class="goi-demo" style="height: 140px">
  <iframe src="/wasm/components/index.html?component=badge" title="Badge live example" loading="lazy"></iframe>
</div>

## In a `.goi` file

```goi
Badge {}

Badge {
	label: "12"
}

Badge {
	label: "99+"
}
```

## Properties

| Property | Type | Notes |
|---|---|---|
| `label` | string | the main text |

## From Go

```go
badge := w.MustByID[*ui.Badge]("unread")
badge.Label.Set(strconv.Itoa(count))
```

Every element also accepts the [common properties](/guide/common-properties/).
