---
title: "Shader"
---

A box filled by a custom WGSL fragment shader. Use it for procedural
backgrounds, animated gradients, generative art or effects that are cheaper to
describe as a few lines of shader math than as drawing commands.

[All components](/components/)

<p align="center">
  <img src="/img/components/shader-light.png" alt="Shader in light mode" style="max-width:45%; height:auto; margin:0 1%;" />
  <img src="/img/components/shader-dark.png" alt="Shader in dark mode" style="max-width:45%; height:auto; margin:0 1%;" />
</p>

## In a `.goi` file

```goi
Shader {
	id:         plasma
	width:      400
	height:     240
	radius:     16
	background: theme.surfaceVariant
}
```

`Shader` accepts the common box properties plus `hdr` (bool, default `false`),
`exposure` (number, `0` uses `0.6`) and `toneMap` (`aces` default, `reinhard`,
`filmic`, `linear`). Give it a `width` and `height`, or let a
[Stack](/components/stack/) or a flex parent size it. The source is installed
from Go with `SetFragment`, because WGSL is too long to keep in a design file. `background`, `borderColor`, `borderThickness`,
`radius` and `shadow` behave like they do on [Canvas](/components/canvas/); the
shader output is clipped and rounded to the box.

## From Go

Find the shader and give it a fragment source. goi supplies the vertex shader,
the `uv` varying and the uniforms, so a source only needs one fragment entry
point:

```go
plasma := w.MustByID[*ui.Shader]("plasma")
plasma.SetFragment(`
@fragment fn fs_main(@location(0) uv: vec2f) -> @location(0) vec4f {
	let p = uv * 2.0 - vec2f(1.0);
	let r = length(p);
	let c = 0.5 + 0.5 * cos(vec3f(0.0, 2.0, 4.0) + r * 6.0 - goi.size.w * 2.0);
	return vec4f(c, 1.0);
}`)
plasma.Animate(true)
```

The shader module receives these declarations before the source:

```wgsl
struct GoiUniforms {
	size: vec4f,    // box width and height in logical pixels, device scale, time in seconds
	pointer: vec4f, // pointer x and y across the box in 0..1, or -1 when outside
	frame: vec4f,   // frame counter, touch down (1/0), elapsed seconds, resolution scale
	palette: array<vec4f, 4>, // theme primary, secondary, tertiary and surface
};
@group(0) @binding(0) var<uniform> goi: GoiUniforms;
@group(0) @binding(1) var goiTex0: texture_2d<f32>;
@group(0) @binding(2) var goiTex1: texture_2d<f32>;
@group(0) @binding(3) var goiTex2: texture_2d<f32>;
@group(0) @binding(4) var goiTex3: texture_2d<f32>;
@group(0) @binding(5) var goiSamp: sampler;
```

`uv` is `(0, 0)` at the top-left of the box and `(1, 1)` at the bottom-right.
The source must define:

```wgsl
@fragment fn fs_main(@location(0) uv: vec2f) -> @location(0) vec4f
```

`SetFragment` is called from Bind or an event handler. Changing the source
recompiles it on the next frame and clears the old picture when passed `""`.
`Animate(true)` re-renders every frame with `goi.size.w` advancing in seconds;
leave it off for a still shader. When the frame depends on state the uniforms do
not carry, call `Invalidate` to render once more. The pointer uniform follows
the mouse or touch position over the box while `goi.pointer.xy` is in `0..1`,
and is `-1, -1` when the pointer is elsewhere.

A shader is rendered with the window's GPU into an offscreen target at the box's
device pixel size (capped at 2048 pixels on the longer side) and painted as a
bitmap in the box. A compile or validation error goes to `App.OnError` and the
log once per source, and the box keeps its background. Because the pixels come
from the live window, a headless `uitest` snapshot without a window shows only
the box background until a window has rendered the shader. With `hdr: true` the shader renders into an `RGBA16Float`
intermediate target and is tone-mapped with `exposure` and `toneMap` to SDR;
return linear scene-referred colours in that mode. The default SDR path is
unchanged. For a 3D scene use [Model3D](/components/model3d/), which has its own
scene graph and OBJ/glTF model loader.

## Advanced shader API

`Shader` is driven from Go; the following methods extend the fragment-only
defaults while keeping existing shaders unchanged:

- **Custom vertex shader:** `SetVertex(src)` replaces the default fullscreen
  quad. The source is placed after `GoiOut`/`GoiUniforms`/texture bindings and
  must declare `@vertex fn goi_vs(@builtin(vertex_index) vi: u32) -> GoiOut`.
- **Texture inputs:** `SetTextures(img0, img1, ...)` binds up to four
  `image.Image` inputs as `goiTex0..3` with `goiSamp`. Passing a previous
  Shader's `FrameImage()` builds a render-to-texture chain. Textures are cached
  per pointer; changing the list re-creates the bind group.
- **Uniforms:** `goi.frame.x` counts rendered frames of that program,
  `goi.frame.y` is 1 while the pointer is pressed, `goi.frame.z` repeats time
  and `goi.frame.w` is the resolution scale. `goi.palette[0..3]` holds the
  current theme's primary, secondary, tertiary and surface colours.
- **Resolution quality:** `SetResolutionScale(scale)` scales the offscreen pixel
  size (clamped `0.25..2`, default `1`; the 2048 px cap still applies). Lower it
  for large animated boxes to trade sharpness for speed.
- **Hot reload / errors:** changing `SetFragment`/`SetVertex`/`SetTextures`
  recompiles on the next frame; `Reload()` forces a recompile even with the same
  source. A compile or render error is written to `Shader.Error`, reported once
  through `App.OnError`, and painted on the component as an error-coloured wash
  with the message when no frame exists. The next successful frame clears it.
- **Accessibility:** the element exposes role `image` and the common
  `semanticsLabel` as its screen-reader name/description.
- **Compute and render-to-texture:** `app.RunCompute(source, input, outputLen)`
  dispatches a WGSL compute shader on the window GPU. goi prepends storage
  bindings `goiInput` and `goiOutput` (both `array<f32>` at bindings 0 and 1);
  the source defines `@compute fn main`, and the output buffer is read back as
  `[]float32`. Shaders output RGBA images that can feed `SetTextures` for
  multi-pass chains (shared offscreen pipeline pieces with [Model3D](/components/model3d/)).

### Performance and limits

The offscreen colour target and readback staging buffer are cached per compiled
program and size and reused every frame instead of being allocated and released
per frame. In a headless benchmark on the reference machine a 256×256 animated
shader frame including readback measures about 3.6 ms (`go test -bench
BenchmarkRenderShader ./internal/render`), dominated by the synchronous GPU
readback; the hard cap stays 2048 px on the longer side, so downsample large
boxes with `SetResolutionScale` when needed. Direct drawing into the window
pipeline is not done because the display list paints node content via bitmaps;
the offscreen cache is the performance path for now. Bitmap atlas growth is
bounded (soft cap 128 regions, 4096 px max, automatic reset) and can be
monitored with `app.ImageAtlasStats() (width, height, regions, packedPixels)`.
HDR targets (`hdr: true`) use `RGBA16Float` intermediate storage and tone-map to
SDR RGBA8 for both SDR and fallback presentation.

Every element also accepts the [common properties](/guide/common-properties/).