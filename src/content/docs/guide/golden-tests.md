---
title: "Golden tests"
---

`ui/uitest` builds a headless snapshot of a design from a `.goi` source string.
It parses, validates, lays out with the embedded fonts, resolves theme roles and
paints the display list without creating a window or touching the GPU, so tests
run on any machine. Compare the snapshot with `Golden` and update files with
`go test -update`:

```go
package ui_test

import (
	"testing"

	"github.com/goi-gui/goi/ui/uitest"
)

const design = `Window {
	background: theme.surface
	Column {
		padding: 16
		spacing: 12
		Text { id: title text: "Hello" role: titleMedium }
		Button { id: save label: "Save" variant: filled width: 120 height: 40 }
	}
}`

func TestSaveButtonGolden(t *testing.T) {
	snap, err := uitest.Build([]byte(design), 320, 200)
	if err != nil {
		t.Fatal(err)
	}
	uitest.Golden(t, "save_button", snap.String())
}
```

The snapshot is text so a diff points at the line that changed:

```
size 320x200 theme=light
layout
Window @0,0 320x200
  Column @0,0 320x200
    Text #title @16,16 37.171875x24
    Button #save @16,52 120x40
display
0 text "Hello" at=16,33.472 size=16 weight=500 ...
1 fill rect=16,52,120,40 r=20/20/20/20 color=#6750a4ff ...
2 text "Save" at=16,76.788 size=14 weight=500 ... align=1 color=#ffffffff ...
```

`layout` lists every visible element with its absolute window rect and id;
`display` lists each paint operation with geometry, colors, borders, radii,
shadows, text runs and alignment, clips, gradients, transforms and bitmap
sources (size and UV, not pixel contents). A design with `theme: dark` builds
with the dark scheme; every other theme name uses light. Decorative loops are
frozen at zero time so the same design always produces the same snapshot.

`Scene.Layout()` and `Scene.DisplayList()` return the two sections on their own
when a test wants to assert one piece. `Golden` reads and writes
`testdata/<name>.golden` in the calling package; pass `-update` once to create or
accept a changed snapshot, then commit the file with the test.

This snapshot is text, so it catches layout shifts, changed colors, missing
text, border, shadow, clip and transform regressions deterministically without
a GPU.

## Pixel screenshots

For a real image, render the same scene through the engine's own GPU pipelines
into an offscreen texture:

```go
img, err := snap.Image() // *image.RGBA at 1x; snap.ImageAt(2) for a 2x frame
if err != nil {
	// No Vulkan, Metal or D3D12 adapter (software adapters such as lavapipe work).
	t.Skip(err)
}
uitest.GoldenImage(t, "save_button", img)
```

`GoldenImage` stores `testdata/<name>.png` and compares it with a small
tolerance for GPU-driver and multisample rounding (mean channel difference at
most 2 of 255, no single channel over 128). Run `go test -update` to accept a
changed image and commit the PNG with the test. The headless renderer follows
the window renderer's shaders, fonts, image atlas and gradients; backdrop blur
(`Backdrop`) and theme `Wipe` passes need a window surface and return an error
in headless mode. Skip the test when `Image` reports that no headless adapter or
device is available so the suite stays runnable on machines without a GPU or
software Vulkan.
