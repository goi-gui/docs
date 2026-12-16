---
title: "Inspector"
---

The visual inspector is a debug overlay that shows which node sits under the
pointer. In a development build (`goi run`, `goi serve` or a development mobile
run), press `Ctrl+Shift+I` on Windows and Linux, or `Cmd+Shift+I` on macOS, to
toggle it at any time without adding code to the app. Release builds from
`goi build` and `goi pack` omit the `goi_dev` tag and leave the shortcut out.
The shortcut runs before focused fields and the framework's editing shortcuts; a
handler registered with `Window.CaptureKey` or `Window.BindShortcut` for the
same combination can take precedence.

You can also control it from Go, in either a development or release build,
usually inside `Bind` behind a flag:

```go
app.ShowInspector(true)
```

Move the pointer over the window and the topmost visible node under it gets a
primary-coloured outline. A small chip beside the node names its element kind,
its `id` when it has one, and its laid-out size in logical pixels, for example
`Button #save  120×40`. The overlay paints above every surface, including
dialogs and the command palette, and follows the active theme. While it is on,
the frame loop keeps painting so the highlight can move with the pointer; turn
it off with `app.ShowInspector(false)` when debugging is done. `app.Inspector()`
reports the switch.

The overlay uses the same hit testing as clicks and screen readers. For code and
tests, `Window.InspectAt` performs that hit test directly and returns the node's
kind, id and window-space bounds:

```go
info, ok := win.InspectAt(140, 80)
if ok {
	fmt.Println(info.Kind, info.ID, info.Bounds)
}
```

`InspectAt` returns false when nothing occupies the point. The inspector only
reports layout and identity; for the semantic tree a screen reader sees, use
`ui.AccessibilityTree`, and for a full property dump inspect the tree from a
headless test.
