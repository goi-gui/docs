---
title: "CameraView"
---

A live camera preview. The view opens the camera while it is active and visible,
streams upright frames into its box, and closes the device when it is hidden,
inactive or the app is backgrounded. Use it for a viewfinder, a QR scanner or a
simple photo capture screen.

[All components](/components/)

<p align="center">
  <img src="/img/components/camera-view-light.png" alt="CameraView in light mode" style="max-width:45%; height:auto; margin:0 1%;" />
  <img src="/img/components/camera-view-dark.png" alt="CameraView in dark mode" style="max-width:45%; height:auto; margin:0 1%;" />
</p>

## In a `.goi` file

```goi
CameraView {
	id:         camera
	width:      100%
	height:     100%
	facing:     back
	fit:        cover
	resolution: "1280x720"
	fps:        30
	active:     true
}
```

The rear camera is the default (`facing: back`); use `front` for a selfie
preview and `any` to accept whichever device is available. On a desktop where
webcams report no facing, `back` selects the first camera and `front` the last
one. `mirror: true` flips the preview horizontally; captured photos returned by
[`CameraViewCamera`](#from-go) are not mirrored. `fit` crops (`cover`), letterboxes
(`contain`) or stretches (`fill`) the frame in the box. `zoom` is a digital zoom
factor from `0.5` to `10` (`1` is the full frame), applied to preview and capture.

`resolution` requests a size such as `"1280x720"`; if the device cannot provide
it the closest advertised mode is opened. `fps` requests the capture rate.

## Properties

| Property | Type | Default | Notes |
|---|---|---|---|
| `facing` | enum | `back` | `any`, `front` or `back`; ignored while a camera index is forced from Go |
| `mirror` | bool | `false` | flips the preview horizontally for selfie views |
| `fit` | enum | `cover` | `cover`, `contain` or `fill` |
| `active` | bool | `true` | opens the camera while visible and active; `false` closes it |
| `resolution` | string | `"640x480"` | requested capture size, `"WIDTHxHEIGHT"` |
| `fps` | number | `30` | requested capture rate |
| `zoom` | number | `1` | digital zoom factor, clamped to `0.5..10` |

The component also accepts the [common properties](/guide/common-properties/).
It exposes the `image` accessibility role with the name `"Camera preview"`
unless `semanticsLabel` overrides it; its state appears as the value/hint.

## Lifecycle and states

The view opens its camera after the first frame when it is visible, active and
the app is in the foreground. Hot reload keeps the open camera as long as the
opening settings are unchanged. While the camera warms up, `camera.State` is
`opening` (or `pending` while the permission dialog is up) and `camera.LoadErr`
may hold `ui.ErrCameraPending` / `ui.ErrCameraNoFrame`. Once frames arrive the
state becomes `streaming` and `LoadErr` clears. Refused permission reports
`denied`, another app holding the device reports `busy`, an unplugged device
reports `disconnected`, and other failures report `error` with the message in
`LoadErr`. A failed open is retried automatically while the view stays active.
Errors are also reported once through `App.OnError`.

On Android declare `camera` in [`goi.yaml`](/guide/goi-yaml/#android)'s
`android.permissions`; the generated activity asks for the permission when the
stream opens. Desktop webcams need no permission, and browser builds use
`navigator.mediaDevices.getUserMedia`. Front and rear sensor rotations are
corrected automatically, so portrait previews and captures are upright. See
[Mobile](/system/mobile/#camera) for the lower-level `ui.Camera` API.

## From Go

The node's properties are ordinary cells. `SetFacing` selects front/back and
clears a forced camera, while `SetCamera(index)` opens a specific device from
`ui.Cameras()`; pass `-1` to return to automatic facing selection. This is how a
phone app switches between multiple rear lenses (for example wide, main and
macro):

```go
view := w.MustByID[*ui.CameraView]("camera")
view.SetMirror(true)
view.SetZoom(1.5)
view.SetActive(true)

cams, _ := ui.Cameras()
for _, cam := range cams {
	log.Printf("%d %s %s", cam.Index, cam.Name, cam.Facing)
}
view.SetCamera(wideIndex) // force a specific rear lens
view.SetCamera(-1)        // back to facing-based selection
```

`CameraIndex()` returns the forced index, or `-1`. `State` and `LoadErr` read
the current lifecycle state and last error. `w.CameraViewCamera("camera")`
returns the open `*ui.Camera` (or `nil`), which can capture the latest frame or
write a photo without opening a second stream:

```go
if cam := w.CameraViewCamera("camera"); cam != nil {
	shot, err := cam.TakePhoto() // *image.RGBA, upright and unmirrored
	if err == nil {
		thumb.SetImage(shot)
	}
}
```

`app.CloseCameraViews()` closes every open view camera explicitly; normally the
view closes them itself when hidden, deactivated or shut down. `ui.Cameras()`
returns each camera's `Index`, `Name`, `Facing`, `Formats`, horizontal `FOV`
and `MinFocusMeters` (very short focus distances identify macro lenses on
Android). Desktop camera names come from SDL; Android falls back to
`Camera <id>` because Camera2 does not expose user-facing names.

Every element also accepts the [common properties](/guide/common-properties/).
