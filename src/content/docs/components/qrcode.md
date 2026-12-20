---
title: "QRCode"
---

A scannable QR Code drawn from a text payload. Use it for links, pairing codes,
tickets or any short text a phone camera should read.

[All components](/components/)

<div class="goi-demo" style="height: 268px">
  <iframe src="/wasm/components/index.html?component=qrcode" title="QRCode live example" loading="lazy"></iframe>
</div>

## In a `.goi` file

```goi
QRCode {
	id:              invite
	width:           220
	data:            "https://goi.kaanksc.com"
	errorCorrection: high
}
```

The code is a square centred in its box, with the standard four-module quiet
zone included. Without a declared width or height it is 200dp square; declaring
one side makes the other follow unless both are set. A box wider than tall keeps
the code square in the middle.

`data` is encoded in byte mode. Valid UTF-8 payloads with non-ASCII bytes carry
a UTF-8 ECI header so scanners return the original text; invalid UTF-8 bytes
are encoded raw without ECI. Versions 1 to 10 are supported: the
largest payloads are about 271 bytes at `low` and 213 bytes at `medium` (less for
`quartile` and `high`). A payload that does not fit draws a small
"QR data too long" message in the error colour instead of a broken code.

The default colours are black modules on white paper. `foreground` replaces the
module colour; the common `background` property replaces the white fill, so a
design can tint the code to the theme (keep enough contrast for a scanner). The
quiet zone takes the background colour.

## Properties

| Property | Type | Default | Notes |
|---|---|---|---|
| `data` | string | — | payload text to encode |
| `errorCorrection` | enum | `medium` | `low`, `medium`, `quartile` or `high` (QR levels L/M/Q/H) |
| `foreground` | color | black | module colour; usually a hex literal or a theme role |

The component also accepts `width`, `height`, `size`, `background`,
`borderColor`, `radius` and the other [common properties](/guide/common-properties/).

## From Go

Replace the payload or error correction setting by writing the properties; the
matrix is re-encoded and cached until either one changes:

```go
qr := w.MustByID[*ui.QRCode]("invite")
qr.Data.Set("https://example.com/ticket/" + ticketID)
qr.ErrorCorrection.Set("quartile")
```

The error-correction name is trimmed and case-insensitive from Go, and an unknown
word falls back to `medium`. `qr.Matrix()` returns the module matrix (`[][]bool`,
true is dark) and an error when the payload does not fit; it is useful for custom
drawing or tests.

Every element also accepts the [common properties](/guide/common-properties/).
