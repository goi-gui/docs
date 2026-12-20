---
title: "HDR and wide colour"
---

goi decodes Radiance HDR images, lets `Image` and `Shader` tone-map linear
values with a selectable curve and exposure, and can export 16-bit/wide-gamut
screenshots. Presentation on an HDR surface is capability-probed and
automatically falls back to SDR RGBA8.

## Images

Radiance `.hdr` files (RGBE, new-style RLE, old-style RLE and flat scanlines)
decode into linear scene-referred pixels with the header `EXPOSURE=` applied.
`Image` keeps the linear copy on the node, so changing its properties re-tone-maps
without reading or decoding the file again:

```goi
Image {
	src:      "goi://images/sunset.hdr"
	width:    480
	height:   270
	exposure: 1.8      // <= 0 uses 0.6 or the file's EXPOSURE header
	toneMap:  filmic   // aces (default), reinhard, filmic or linear
}
```

16-bit PNG and TIFF files are decoded through Go's image readers and converted
to sRGB 8-bit for the RGBA renderer. TIFF supports the baseline 8/16-bit RGB and
grayscale variants of `golang.org/x/image/tiff`. EXR is not decoded; decode or
convert it before handing bytes to goi.

From Go:

```go
hdr, _ := ui.DecodeHDR(data) // *ui.HDRImage, linear floats kept
img, _ := hdr.ToneMap(ui.HDRDecodeOptions{Exposure: 2, ToneMap: "reinhard"})
img16, _ := hdr.ToneMap16(ui.HDRDecodeOptions{}) // *image.NRGBA64
isHDR := ui.IsHDRImage(data)                       // true for Radiance .hdr bytes
converted, _ := ui.DecodeHDRImage(data, ui.HDRDecodeOptions{ToneMap: "aces"})
_ = converted
out, _ := os.Create("shot16.png")
ui.EncodeHDRPNG(out, hdr, ui.HDRDecodeOptions{ToneMap: "aces"})
```

Safety limits: decoded HDR images are capped at 8,192 px per side and 8 million
pixels; negative, NaN and Inf channels become 0 and very bright channels clamp
to 65504 (the half-float ceiling). The default ACES exposure is 0.6, and tone
mapping always returns colour in SDR sRGB.

## Shaders

`Shader` accepts `hdr: true` to render into an `RGBA16Float` intermediate target
and then tone-map to SDR because the presentation surface is SDR today:

```goi
Shader {
	id:        glow
	width:     320
	height:    180
	hdr:       true
	exposure:  0.8
	toneMap:   aces
}
```

With `hdr: true`, return **linear** colours from `fs_main`; values above 1 are
preserved until tone mapping. With the default `hdr: false` the existing
`RGBA8Unorm` path is byte-for-byte unchanged, so existing shaders do not shift
colour. From Go, `render.GPU.RenderShaderHDR` exposes the same path.

## Surface capability detection

`App.HDRCapabilities()` returns the renderer's `HDRCapabilities`:

```go
c := app.HDRCapabilities()
// c.Supported, c.CandidateFormat, c.WideGamut, c.Backend, c.Reason, c.Formats
if !app.HDRSupported() {
	log.Println("HDR fallback:", c.Reason)
}
```

Today `Supported` is false: the wgpu binding's `SurfaceConfiguration` has no
colour-space field, so the renderer cannot signal an HDR signal to the
compositor even when a float surface format is listed. Candidate formats are
still probed and reported; `SetColorSpace` returns a clear error if a non-sRGB
space is requested while the surface is SDR. The SDR fallback keeps colours and
screenshots/PDF output identical to before.

### Platform notes

- **Wayland:** HDR needs the `wp_color_manager_v1` protocol and a compositor
  that advertises HDR/surface colour metadata; SDL/WebGPU bindings here expose
  no such metadata yet. SDR BGRA8 is used.
- **Windows:** HDR10/scRGB output needs DXGI swapchain colour-space selection
  (`DXGI_COLOR_SPACE_RGB_FULL_G2084_NONE_P2020` or scRGB) and Windows HDR
  enabled in display settings; the current backend configures SDR only.
- **macOS:** EDR needs a Metal `CAMetalLayer` with `wantsExtendedDynamicRangeContent`
  and an extended-range pixel format (RGBA16Float); the current layer is SDR.
- **Android:** HDR needs an `AHardwareBuffer`/SurfaceView HDR config and
  `EGL_GL_COLORSPACE_BT2020_PQ_EXT`; the current SDL window is SDR RGBA8.
- **Headless/tests:** no presentation surface; `HDRSupported` is false with a
  reason, and the offscreen HDR shader/image path still runs and tests tone
  mapping.

## Wide-gamut colours and exports

```go
cs, _ := ui.ParseColorSpace("display-p3") // srgb, display-p3, rec-2020
p3Theme := ui.ThemeInColorSpace(ui.M3LightTheme(), cs)
red := ui.ConvertSRGBColor(0xFF0000FF, cs)
```

Conversions use linear-light matrices (D65) and re-encode with the sRGB
transfer curve. The Display P3 and Rec.2020 to-sRGB conversions clamp only
negative components, so linear values above 1 keep their HDR headroom, and a
NaN input maps to 0. PNG/JPEG ICC profiles with an `iCCP` chunk or JPEG
`ICC_PROFILE` APP2 marker are read; Display P3 profiles are converted to sRGB on
load, sRGB is accepted, and other profiles are left as decoded with no
conversion. The documented supported profiles are sRGB and Display P3.

`Window.Capture16(ui.CaptureOptions{ColorSpace: ui.ColorSpaceDisplayP3})`
returns an `image.NRGBA64` screenshot in the requested space; the default
`Capture`/`Screenshot` stay 8-bit SDR sRGB, and PDF output remains sRGB.
`ThemeInColorSpace` is the opt-in wide-gamut palette and does not change design
file colour syntax.