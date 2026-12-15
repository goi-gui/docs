---
title: "Model3D"
---

A box that renders a 3D model with a depth buffer, lighting and optional
textures. Use it for product previews, CAD/asset viewers, simple games and
illustrations that need real perspective.

[All components](/components/)

<p align="center">
  <img src="/img/components/model3d-light.png" alt="Model3D in light mode" style="max-width:45%; height:auto; margin:0 1%;" />
  <img src="/img/components/model3d-dark.png" alt="Model3D in dark mode" style="max-width:45%; height:auto; margin:0 1%;" />
</p>

## In a `.goi` file

```goi
Model3D {
	id:             preview
	src:            "goi://models/cube.glb"
	width:          420
	height:         300
	radius:         16
	background:     theme.surfaceContainer
	autoRotate:     true
	wireframe:      false
	cameraYaw:      30
	cameraPitch:    20
	cameraDistance: 0
	lightAzimuth:   35
	lightElevation: 45
	ambient:        0.3
	lightColor:     #FFFFFFFF
}
```

`Model3D` supports the common box properties (`background`, `borderColor`,
`borderThickness`, `radius`, `shadow`, `opacity`, transforms and so on), plus:

| property | type | meaning |
|---|---|---|
| `src` | string | model file in the asset container or disk: `.obj`, `.gltf` or `.glb`; sibling MTL/textures/buffers resolve relative to it |
| `autoRotate` | bool | turns the camera around the model continuously; `false` by default |
| `wireframe` | bool | draws triangle edges instead of filled faces; `false` by default |
| `cameraYaw` | number | horizontal camera angle in degrees; `0` looks from +Z |
| `cameraPitch` | number | vertical camera angle in degrees, clamped to ±89; default `20` |
| `cameraDistance` | number | orbit distance; `0` fits the model automatically |
| `lightAzimuth` | number | direction of the directional light around Y in degrees; default `35` |
| `lightElevation` | number | elevation of the directional light in degrees; default `45` |
| `ambient` | number | ambient light strength `0..1`; default `0.25` |
| `lightColor` | color | directional light colour; default white |

## From Go

Models can be loaded from files, built from primitives or parsed from OBJ/glTF
data and attached directly:

```go
preview := w.MustByID[*ui.Model3D]("preview")
cube := ui.NewCube(1)
cube.Material.BaseColor = [4]float64{0.78, 0.28, 0.18, 1}
preview.SetModel(ui.ModelFromMesh(cube))

preview.OnPick(func(hit ui.ModelHit) {
	// hit.Mesh, hit.Part, hit.Point, hit.Normal, hit.UV
	status.Text.Set(fmt.Sprintf("picked %s", hit.Mesh.Name))
})
```

`ui.NewCube(size)`, `ui.NewSphere(radius, segments, rings)` and
`ui.NewPlane(width, depth)` return meshes; `ui.ModelFromMesh` wraps one in a
model. `ui.LoadOBJ(obj, mtl)` parses Wavefront text, and `ui.LoadGLTF(data,
loadURI)` parses glTF 2.0 or GLB data (the callback resolves external URIs).
`Model3D` files loaded through `src` also resolve textures and MTL files.

### Interaction and picking

- Drag with the primary pointer button to orbit the camera; hold Shift or use a
  secondary/middle button to pan the target.
- The mouse wheel zooms in and out around the target.
- A click/tap without dragging raycasts the model and calls `OnPick` with the
  nearest hit. A miss calls nothing.
- `ResetCamera()` restores automatic fit framing and default angles.

### Materials and rendering

- Meshes have positions, normals, UVs and per-vertex colours; absent normals
  are computed from triangles.
- Materials hold an sRGB-ish `BaseColor`, an optional RGBA `Texture` and a
  `DoubleSided` flag; lighting is Lambert diffuse plus a small Blinn-Phong
  highlight from the directional light and ambient term.
- Transparent materials render with alpha blending and depth testing; parts are
  not sorted back-to-front, so overlapping transparent geometry can show order
  artefacts. Double-sided materials disable back-face culling.
- Rendering uses the window's GPU device into an offscreen RGBA8Unorm target
  with a depth buffer, capped at 2048 pixels on its longer side, then paints the
  frame as a bitmap. Mesh vertex/index buffers and textures are cached and parts
  outside the view frustum are skipped. The model is re-rendered only when a
  property, camera state or model revision changes, or while `autoRotate` is on.
- OBJ/MTL supports `v`, `vt`, `vn`, faces with all reference forms and negative
  indices, groups/objects, `Kd`, `d`/`Tr` and `map_Kd`. glTF/GLB supports
  triangle primitives, indexed and non-indexed geometry, node hierarchies,
  column-major matrices or TRS nodes, base-colour factors/textures and
  double-sided materials. Compressed extensions (Draco/meshopt) and non-triangle
  primitives are rejected with an error; compressed geometry must be expanded
  before loading.
- Colours are rendered for SDR RGBA8 output today; true HDR/wide-gamut surfaces
  are a separate roadmap item. Model loading and rendering errors are reported
  through `App.OnError` and appear in the log; the box keeps its background.
- In headless `uitest` snapshots (no live window) only the box background is
  present until a window has rendered a frame, like [Shader](/components/shader/).

Every element also accepts the [common properties](/guide/common-properties/).