---
title: "Screenshots and PDF"
---

Capture what a window draws, save it as PNG, or turn it into a one-page PDF. The
same GPU pipelines that draw the window render the image, so custom fonts,
images, charts, gradients, shadows, backdrop blur and theme wipes match what is
on screen.

## Screenshot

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

A screenshot needs a GPU adapter and a live window; a headless test without a
driver gets an error instead of a picture. On a high-DPI display the returned
image is larger than the logical window size (`w.Size()`).

## PDF

`WritePDF` lays an image onto a single PDF page and needs no platform print
service. The image is stored losslessly as zlib-compressed RGB and fitted inside
the page margins with its aspect ratio kept, centered on the page.

```go
err := w.SavePDF("/path/to/page.pdf", ui.PDFOptions{
	Landscape: true,
	Title:     "Invoice 1042",
})
```

`w.SavePDF(path, ui.PDFOptions{...})` captures the window and writes the PDF in
one call. For an image captured earlier, `ui.WritePDF(writer, img, opt)` writes
the same document to any `io.Writer`, which can run on a background goroutine
after the screenshot was taken.

`PDFOptions` has zero-value defaults:

| field | meaning |
|---|---|
| `Landscape` | swap the page width and height |
| `PageWidth`, `PageHeight` | page size in PDF points (1/72 inch); zero uses A4 (595.28 × 841.89) |
| `Margin` | margin in points; zero uses 24, a negative value uses none |
| `Title` | document title; non-ASCII titles are written as UTF-16BE |

The PDF page is a raster image: text is drawn by goi and is not selectable PDF
text, and there are no vector pages or multi-page reports. Design the window at
the aspect ratio you want to fill, capture it, and print or share the saved PDF
with the system's PDF viewer. goi does not open a system print dialog itself.
