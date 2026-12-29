---
title: "Shader"
---

A box filled by a custom WGSL fragment shader. Use it for procedural
backgrounds, animated gradients, generative art or effects that are cheaper to
describe as a few lines of shader math than as drawing commands.

[All components](/components/)

<div class="goi-demo" style="height: 288px">
  <iframe src="/wasm/components/index.html?component=shader" title="Shader live example" loading="lazy"></iframe>
</div>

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
@group(0) @binding(6) var<uniform> goiParams: array<vec4f, 64>;
```

`goiParams` is always the last binding: 64 `vec4f` records, or 256
`float32` values, read as `goiParams[i].x/.y/.z/.w`. New shaders start with
zeroes; `SetParams(vals...)` copies up to 256 values, zero-fills the rest of the
buffer when fewer are passed and ignores values past 256, and `Params()` returns
a copy of the full 256-float buffer. Parameter updates
only rewrite that 1 KB uniform buffer — the shader module, pipeline, bind group
and textures stay intact — and schedule one render without needing
`Animate(true)`. Values persist on the node across frames, and shaders that never
call `SetParams` behave exactly as before.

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
- **Texture inputs:** `SetTextures(inputs...)` binds up to four inputs as
  `goiTex0..3` with `goiSamp`, in order. Each input may be an `image.Image`
  (uploaded as RGBA8, as before), another `*Shader` (its stored output is
  sampled directly on the GPU) or `nil` (white fallback); any other value
  behaves like `nil`. The same four slots and sampler are kept, and extra
  inputs past four are ignored. `Inputs()` returns the installed inputs in
  binding order; `Textures()` returns only the image inputs, with a `nil` slot
  for a shader or empty input. The cache still accepts a previous Shader's
  `FrameImage()` as an `image.Image` for SDR render-to-texture chains.
- **Linear targets and GPU chaining:** `SetLinear(true)` renders the shader
  into a stored `RGBA16Float` texture using the same box × DPR × resolution
  scale sizing and 2048 px cap, preserving fragment output unchanged: no tone
  mapping, exposure or 0..1 clamp (`hdr`, `exposure` and `toneMap` are ignored
  in this mode). It does no CPU readback, allocates no bitmap frame, adds no
  display-list ops (the box background remains), `FrameImage()` returns nil and
  `SetFrame` is ignored.
  A linear shader still lays out and responds to `Invalidate`, `SetFragment`,
  `SetVertex`, `SetResolutionScale`, `SetParams`, `SetTextures` and
  `SetLinear(false)`. A `*Shader` input binds a linear parent's stored
  RGBA16Float view or a non-linear parent's RGBA8 frame view directly; both are
  `texture_2d<f32>` and sampled with normalized `uv` through the existing
  filtering `goiSamp`. A typical multi-pass image pipeline keeps its early
  passes linear and finishes with a normal SDR shader whose frame is painted
  and read back with `FrameImage()`.
- **Dependency order and freshness:** drawing a shader first draws every dirty
  upstream `*Shader` it consumes, transitively, in the same UI frame, then the
  shader itself; tree order does not matter. Each stage is drawn at most once
  per UI frame even if several shaders consume it. Any change that dirties an
  upstream shader (`SetParams`, `SetTextures`, `SetFragment`, `SetVertex`,
  `Invalidate`, `SetLinear`, or a pixel-size change) marks all direct and
  transitive dependents dirty, so changing an early stage's parameters alone
  refreshes the final SDR frame on the next frame without `Invalidate` on the
  last stage. Non-animated linear stages render only when they are dirty or an
  upstream dependency change requires them; `Animate(true)` still redraws them
  every frame. Parameter or upstream-content changes never recompile a
  dependent's WGSL — only fragment/vertex source changes do — and bind groups
  are rebound only when the input list changes or a stored input texture is
  replaced. Removed upstream shaders release their stored textures once
  nothing references them or they leave the tree. Self-references and longer
  cycles are reported through `App.OnError` and `Shader.Error`, the cyclic
  chain is skipped without recursing or deadlocking, and removing the cycle
  clears the error and resumes rendering.
- **Uniforms:** `goi.frame.x` counts rendered frames of that program,
  `goi.frame.y` is 1 while the pointer is pressed, `goi.frame.z` repeats time
  and `goi.frame.w` is the resolution scale. `goi.palette[0..3]` holds the
  current theme's primary, secondary, tertiary and surface colours.
- **Resolution quality:** `SetResolutionScale(scale)` scales the offscreen pixel
  size (clamped `0.25..2`, default `1`; the 2048 px cap still applies). Lower it
  for large animated boxes to trade sharpness for speed.
- **Hot reload / errors:** changing `SetFragment`/`SetVertex` recompiles on the
  next frame, while `SetTextures` updates the input bindings without
  recompiling the WGSL; `Reload()` forces a recompile even with the same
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
HDR targets (`hdr: true`) and linear targets (`SetLinear(true)`) use `RGBA16Float`
storage; `hdr: true` tone-maps to SDR RGBA8 for playback, while linear mode
stores the raw float output in a GPU texture for another shader to sample
without readback. Normal SDR/`hdr` shaders still read back synchronously to
their bitmap frame.

Every element also accepts the [common properties](/guide/common-properties/).
