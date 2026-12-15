---
title: "Barcode"
---

A Code 128 barcode for printable ASCII data: order numbers, member IDs, asset
tags and similar short codes.

[All components](/components/)

<p align="center">
  <img src="/img/components/barcode-light.png" alt="Barcode in light mode" style="max-width:45%; height:auto; margin:0 1%;" />
  <img src="/img/components/barcode-dark.png" alt="Barcode in dark mode" style="max-width:45%; height:auto; margin:0 1%;" />
</p>

## In a `.goi` file

```goi
Barcode {
	id:     orderCode
	data:   "GOI-2026-0042"
	width:  360
	height: 80
}
```

The 10-module quiet zone on each side is included, so the bars fill the declared
box without extra padding. Without a declared size the component reserves a
320x80 box; `width` and `height` override their own side.

Code 128 chooses its code set automatically: an even-length string made only of
digits is encoded in Code C (two digits per symbol), and anything else uses
Code B for printable ASCII (characters 32 to 126). Empty data or other
characters draws a small "Barcode data must be printable ASCII" message in the
error colour instead of broken bars. The barcode fills the box height; keep it
at least 60dp tall and give it enough width for a reliable scan.

The default colours are black bars on white paper. `foreground` replaces the bar
colour and the common `background` property replaces the white fill. The quiet
zones take the background colour.

## Properties

| Property | Type | Default | Notes |
|---|---|---|---|
| `data` | string | — | printable ASCII payload |
| `foreground` | color | black | bar colour |

The component also accepts `width`, `height`, `background`, `borderColor`,
`radius` and the other [common properties](/guide/common-properties/).

## From Go

Write `Data` and the next frame redraws the bars:

```go
code := w.MustByID[*ui.Barcode]("orderCode")
code.Data.Set("GOI-2026-0042")
```

The component is drawn by the framework; no extra Go calls are needed to
encode a code. Its accessible role is `image` with the payload as the label.

Every element also accepts the [common properties](/guide/common-properties/).
