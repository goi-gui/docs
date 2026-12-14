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

This is a golden snapshot of layout and drawing commands, not a pixel
screenshot: it catches layout shifts, changed colors, missing text, border,
shadow, clip and transform regressions deterministically, while glyph
rasterization and anti-aliasing are the renderer's own tests.
