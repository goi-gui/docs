---
title: "Banner"
---

A full-width message with a severity, an optional line of detail and one action.
Use it for something the page should keep saying — an update that is ready, a
setting that needs attention — where a snackbar would disappear too soon.

[All components](/components/)

<p align="center">
  <img src="/img/components/banner-light.png" alt="Banner in light mode" style="max-width:45%; height:auto; margin:0 1%;" />
  <img src="/img/components/banner-dark.png" alt="Banner in dark mode" style="max-width:45%; height:auto; margin:0 1%;" />
</p>

## In a .goi file

```goi
Banner {
	label:      "Update ready"
	supporting: "Restart to install it"
	action:     "Restart"
	variant:    warning
	width:      360
}
```

## Properties

| Property | Type | Notes |
|---|---|---|
| `label` | string | the message |
| `supporting` | string | a second line of detail |
| `action` | string | the action label at the end; empty shows none |
| `icon` | string | overrides the severity's own glyph |
| `variant` | enum | `info` (default), `success`, `warning`, `error` |

Every element also accepts the [common properties](/guide/common-properties/).

## Behaviour

The severity tints the icon and the action; the surface stays the same, so two
banners next to each other read as one family. Only the action is pressable, and
the banner does not hide itself: its visibility is the design's state, so an app
clears the same value that showed it when the message no longer applies.

## Events

| Event | Payload | Notes |
|---|---|---|
| `onAction` | `string` | the action was pressed; the payload is its label |

## From Go

```go
banner := w.MustByID[*ui.Banner]("banner")
banner.Label.Set("Update ready")
banner.Action.Set("Restart")
banner.OnAction(func(action string) {
	if action == "Restart" {
		restart()
	}
})
```
