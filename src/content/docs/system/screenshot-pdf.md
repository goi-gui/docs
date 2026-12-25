---
title: "Screenshots and PDF"
---

Capture what a window draws, save it as PNG, turn it into a one- or multi-page
PDF, or send it to a printer. The raster path uses the same GPU pipelines that
draw the window, so custom fonts, images, charts, gradients, shadows, backdrop
blur and theme wipes match what is on screen. The vector path emits real PDF
shapes, selectable text and link annotations.

## Screenshot and Capture

[`Window.Screenshot`](https://pkg.go.dev/github.com/goi-gui/goi/ui#Window.Screenshot)
returns an `*image.RGBA` at the window's device scale. Call it on the UI
goroutine, from `Bind`, an event handler or `App.Post`; it builds the display
list from the live tree, so a value changed just before the call is already in
the picture.

```go
func Bind(w *ui.Window) error {
	export := ui.MustByID[*ui.Button](w, "export")
	export.OnClick(func(ui.ClickEvent) {
		img, err := w.Screenshot()
		if err != nil {
			return
		}
		go func() {
			path := filepath.Join(ui.DataDir(), "screen.png")
			f, err := os.Create(path)
			if err != nil {
				return
			}
			defer f.Close()
			png.Encode(f, img)
		}()
	})
	return nil
}
```

`Window.Capture(ui.CaptureOptions{...})` is the flexible form:

| field | effect |
|---|---|
| `Scale` | logical-to-pixel scale; zero uses the window's device scale, a positive number such as `2` exports at 2× |
| `Region` | crop rectangle in logical window pixels; `nil` captures the whole window |
| `Transparent` | clear the offscreen target with alpha zero instead of the theme surface |
| `HideDebug` | omit the FPS and inspector overlays |
| `FullContent` | capture a full-window vertical scroll page at its full content height (expands the layout temporarily; nested fixed-height scrollers keep their visible viewport) |
| `ColorSpace` | used by `Capture16` for wide-gamut output; sRGB by default |

A screenshot needs a GPU adapter and a live window; a headless test without a
driver gets an error instead of a picture. On a high-DPI display the returned
image is larger than the logical window size (`w.Size()`).

## Multi-page PDF

`WritePDFPages` and `ui.SavePDFPages` build PDFs from
`[]ui.PDFPage`; each page has an `Image` fitted inside the margins with its
aspect ratio preserved. On the desktop `SavePDFPages(path, pages, opt)` writes
through a temporary file and renames it only on success, so a failed export never
leaves a half-written PDF behind; in a browser it builds the PDF and downloads it
under the base name of `path`.

```go
pages := []ui.PDFPage{{Image: cover}, {Image: table}}
err := ui.SavePDFPages("report.pdf", pages, ui.PDFOptions{
	Paper:       "A4",
	Header:      "Quarterly report",
	Footer:      "Confidential",
	PageNumbers: true,
})
```

Set `SlicePages: true` on a single tall capture to split it into vertically
continuing pages at the same scale. `Window.SavePDF` remains the one-call form
for the current window:

```go
err := w.SavePDF("/path/to/page.pdf", ui.PDFOptions{
	Landscape: true,
	Title:     "Invoice 1042",
	Author:    "Ada Lovelace",
})
```

`WritePDF(writer, img, opt)` writes a one-page raster PDF to any `io.Writer`,
which can run on a background goroutine after the screenshot was taken.

### PDFOptions

The zero value is A4 portrait, a 24-point margin and lossless RGB compression.

| field | meaning |
|---|---|
| `Paper` | preset name: `A4`, `Letter`, `A3` or `Legal`; empty uses `PageWidth`/`PageHeight`, zero falls back to A4. `ui.PDFPaperSizes()` lists the presets |
| `PageWidth`, `PageHeight` | page size in PDF points (1/72 inch); zero uses the preset or A4 |
| `Landscape` | swap the page width and height |
| `Margin` | margin in points; zero uses 24, a negative value uses none |
| `Title`, `Author`, `Subject`, `Keywords`, `Creator` | document info metadata; non-ASCII strings are written as UTF-16BE |
| `JPEGQuality` | `1..100` embeds page images as JPEG (`DCTDecode`) instead of lossless `FlateDecode` |
| `Background` | `0xRRGGBB` composited under transparent image pixels; zero is white |
| `SlicePages` | split images taller than one content page into vertical pages |
| `Header`, `Footer` | 9pt Helvetica text in the top and bottom margins |
| `PageNumbers` | draws `Page N of M` in the bottom margin |
| `Vector` | makes `Window.SavePDF` / `Window.Print` use the vector path |

## Vector PDF

Set `Vector: true` (or call `Window.SaveVectorPDF`) to export the display list
as PDF content instead of a screenshot:

```go
err := w.SavePDF("report.pdf", ui.PDFOptions{Vector: true, Title: "Report"})
// or
err = w.SaveVectorPDF("report.pdf", ui.PDFOptions{Title: "Report"})
```

The vector path emits:

- solid fills, rounded rectangles, circles, arcs, borders and op rotation/scale
  as PDF path operators with opacity states;
- `Text` runs as standard Helvetica / Helvetica-Bold / Helvetica-Oblique /
  Helvetica-BoldOblique text with WinAnsi encoding, so ASCII and Latin-1 text is
  selectable and searchable with `pdftotext` and PDF readers;
- `Text` and `RichText` link runs as PDF `/Link` annotations with `/URI`
  actions;
- bitmaps as embedded RGB image XObjects with an alpha soft mask when needed.

Limitations of the compact vector path: gradients use their first color stop,
shadows, backdrop blur and theme wipes are omitted, icons are skipped, and
characters outside Windows-1252 (for example Arabic, CJK or emoji) are written
as `?` because no font subset is embedded. Use the raster path when exact visual
fidelity matters.

## Printing

`Window.Print(opt)` builds the PDF (raster, or vector with `opt.Vector`) and
sends it to the platform print path. `ui.PrintSupported()` reports whether the
current machine has one.

```go
if err := w.Print(ui.PDFOptions{Title: "Invoice 1042"}); errors.Is(err, ui.ErrPrintUnsupported) {
	// No printer tool here: save a PDF and let the user print it.
	_ = w.SavePDF("invoice.pdf", ui.PDFOptions{Title: "Invoice 1042"})
}
```

Platform behaviour:

- **Linux, macOS and other Unix builds:** `lp` is used when CUPS provides it
  (`lp -t <title> <file>`), otherwise `lpr`; this sends a direct job to the
  default printer. The temporary PDF is deleted when the command exits. When
  neither command is installed, `Print` returns `ui.ErrPrintUnsupported`; there
  is no GTK/portal print dialog wiring yet, so offer save-as-PDF as the
  fallback.
- **Windows:** PowerShell runs `Start-Process -FilePath <file> -Verb Print`,
  which opens the default PDF viewer's print verb; the temporary file is removed
  shortly afterwards. Without PowerShell, `ErrPrintUnsupported` is returned.
- **Browser (wasm):** `Print`, `SavePDF`, `SaveVectorPDF` and `SavePDFPages`
  download the generated PDF (`document.pdf`, `<Title>.pdf` or the path's base
  name); the browser does not expose a universal print-dialog API for a PDF blob.
- **Android:** no native print bridge is wired yet; `PrintSupported` is false
  and `Print` returns `ErrPrintUnsupported`. Use `SavePDF`/`SaveBytes` or share
  the saved PDF with the system print service for now.

The generated PDF is not signed or encrypted. Raster page text is not
selectable; use the vector path when text selection matters.