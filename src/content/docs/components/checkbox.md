---
title: "Checkbox"
---

A binary choice with an optional label.

[All components](/components/)

<div class="goi-demo" style="height: 140px">
  <iframe src="/wasm/components/index.html?component=checkbox" title="Checkbox live example" loading="lazy"></iframe>
</div>

## In a `.goi` file

```goi
Checkbox {
	label:   "Remember me"
	checked: true
}
```

## Properties

| Property | Type | Notes |
|---|---|---|
| `label` | string | the main text |
| `disabled` | bool | dims the element and blocks input |
| `readOnly` | bool | shows the value and blocks input from changing it |
| `checked` | bool | on/off state |

## From Go

```go
cb := w.MustByID[*ui.Checkbox]("remember")
cb.OnToggle(func(v bool) { remember = v })
cb.Checked.Set(true)
```

Every element also accepts the [common properties](/guide/common-properties/).
