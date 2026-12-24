---
title: "Image"
---

Draws a decoded bitmap. `src` names a file in the design's asset container
(`goi://`), a file on the machine, or an `http`/`https` URL; either way the
element takes part in layout immediately. PNG, JPEG, GIF, WebP, JPEG XL and
Radiance HDR (`.hdr`) all decode; a GIF, APNG, animated WebP or animated JPEG XL
plays on its own. Radiance HDR values stay available as linear pixels and are tone-mapped to SDR
sRGB with `exposure` and `toneMap` (ACES by default); see
[HDR and wide colour](/guide/hdr/). Go can also hand it a bitmap directly with
`SetImage`, which needs no file at all.

[All components](/components/)

<div class="goi-demo" style="height: 334px">
  <iframe src="/wasm/components/index.html?component=image" title="Image live example" loading="lazy"></iframe>
</div>

## In a `.goi` file

```goi
// A file inside the design's container: the assets directory in development,
// embedded automatically by goi build.
Image {
	src:    "goi://images/cover.png"
	fit:    cover
	width:  240
	height: 135
	radius: 12
}

// A file on this machine, relative to the working directory or absolute.
Image {
	src:    "./photos/me.jpg"
	fit:    contain
	width:  240
	height: 135
}

Image {
	src:        "https://picsum.photos/600/400"
	fit:        cover
	width:      240
	height:     135
	radius:     12
	background: theme.surfaceContainerHighest
}
```

## Where a `src` points

| Form | Reads |
|---|---|
| `goi://images/cover.png` | the `assets` directory, embedded by `goi build` |
| `./cover.png`, `cover.png` | the working directory of the process |
| `/home/me/cover.png` | that absolute path |
| `https://…`, `http://…` | the network, in the background |

`goi://` is the form that works the same in development and in a build:
`goi run` reads the `assets` directory and `goi build` embeds it, with no embed
directive in the app. A plain path never touches the container, so an app that
lets the user pick a photo can pass their path straight through.

## Properties

| Property | Type | Notes |
|---|---|---|
| `src` | string | `goi://` container path, a machine path, or an `http`/`https` URL |
| `fit` | enum | `cover`, `contain` or `fill` |
| `crossfadeSrc` | duration | fade from the old picture to the new one when `src` changes; `0` by default, no fade |
| `paused` | bool | holds a GIF, APNG, WebP or JPEG XL animation where it is; `false` by default |
| `loop` | bool | repeats the animation; `true` by default, `false` plays one pass |
| `lazy` | bool | defer reading and decoding `src` until the box is on screen; `false` by default |
| `exposure` | number | HDR exposure multiplier used before tone mapping; `0` (default) uses `0.6` or the HDR file's `EXPOSURE` header |
| `toneMap` | enum | HDR tone-mapping curve: `aces` (default), `reinhard`, `filmic` or `linear` |

An image takes the common `borderThickness`, `borderColor` and `borderType`, and
draws that ring over the picture. `radius` rounds the crop itself: when a
scrolling area shows only part of an image, the rounded corners stay on the
image's own box, so the edge the viewport cuts is straight rather than rounded
again.

`crossfadeSrc: 500ms` blends the outgoing picture into the new one over that
duration when `src` changes, including a change from an expression or `SetImage`
from Go. The default `0` switches at once; the first load has nothing to fade
from, and `SetImage(nil)` clears at once.

A local path is read and decoded while the window is built, so the first frame
already has it; the decoded bitmap is cached by `src`, so a reload does not read
it again. A `src` written as an expression is read once the expression pass has
given it a value, so a row built by `for … range` shows its picture too, and an
app that changes `src` from Go swaps the bitmap without a reload. A remote `src` is fetched in the background: the node lays out at
its declared size straight away and paints a faint wash that breathes until the
bitmap lands. Nothing else waits for the network — a slow host cannot hold up the
window's first frame or a hot reload, and a broken URL leaves a coloured
placeholder instead of a hole.

With `lazy: true` a local file is not read and a remote URL is not fetched until
the image's box is on screen. Give it a `width` and `height` so the page reserves
the space before the picture lands; an image with no declared size loads at once,
because the file is what gives it a size.

What happens to a remote image:

- The URL is fetched once per app, not once per node: two `Image` elements with
  the same `src` share one request, and the decoded bitmap is cached so a reload
  does not fetch it again.
- The download is capped at 32 MiB and times out after 20 seconds. Anything
  larger, a non-200 status or a decode failure is recorded in `LoadErr` on the
  node and the placeholder stays.
- Decoding happens off the UI goroutine, and the result is handed back with
  `App.Post`, so a large JPEG cannot drop a frame.
- A fetch that lands after a hot reload fills in the new nodes; the tree is
  searched by `src` when the data arrives rather than holding old pointers.

## Animation

A `GIF`, an animated `PNG` (APNG), an animated `WebP` or an animated
`JPEG XL` plays without any Go code. Frames are
decoded once, when the file loads, and composited to full-size pictures, so
playing is a pixel swap rather than per-frame decoding. The element keeps its
declared size, and `fit` applies to every frame.

- A GIF honours its frame delays, transparency and disposal method, so a
  sub-frame that clears does not drag the previous one along.
- An APNG honours its blend and dispose operations the same way.
- An animated WebP arrives already composited, with its frame delays and loop
  count; an animated JPEG XL does the same.
- An animation with more than 512 frames, or one whose frames add up to more
  than 128 MiB, is held on its first frame instead: a remote file is untrusted
  and must not be able to exhaust memory.

`loop` is `true` by default, so an animation repeats forever; `loop: false`
plays one pass and holds the last frame, whatever loop count the file declares.
`paused: true` starts held, which a still screenshot or a reduced-motion build
wants. `SetImage` replaces the animation with the bitmap it is given.

### Transport

`play`, `pause` and `stop` are the same three moves everywhere:

| Method | Effect |
|---|---|
| `play()` | resumes, or replays from the first frame after `stop()` or a finished one-shot |
| `pause()` | holds the current frame |
| `stop()` | rewinds to the first frame and pauses there |

From Go they are methods on the node; from a design, an event can call them on
an element by id, with no Go handler at all:

```goi
Image {
	id:  gif
	src: "goi://pulse.gif"
}

Button {
	label:   "Play"
	onClick: gif.play
}

Button {
	label:   "Pause"
	onClick: gif.pause
}

Button {
	label:   "Stop"
	onClick: gif.stop
}
```

```go
spin := w.MustByID[*ui.Image]("spinner")
spin.Paused.Set(true)   // the property, for a switch
spin.Pause()            // the method, for a one-off
spin.Play()
spin.Stop()
```

HDR files use the standard RGBE encoding (flat, old-style or new-style RLE
scanlines) and support all four axis signs in the resolution line. `exposure`
and `toneMap` control the SDR sRGB mapping and can change without decoding the
file again; see [HDR and wide colour](/guide/hdr/).

A picture is decoded once per `src` and cached. Its longest side is capped at
2048 px at load, so a 12-megapixel photo does not hold 49 MB of pixels for a
400dp box; the decoded images share a 64 MB LRU, and the oldest one is reloaded
when it comes back. `App.ImageCache(bytes)` changes that budget.

A hidden page does not keep its pictures in memory. When a page leaves the tree
or its exit transition ends, its `Image` and `SVG` nodes release their decoded
bitmaps, animation frames and HDR source, and the image cache drops every
picture no shown element uses even when its budget still has room. The image
atlas starts over at the size the visible page needs, and releasing a large
amount of pixels asks the Go runtime to return the freed heap to the OS.
Coming back reads the compressed bytes from the disk cache and decodes them
again. Bitmaps supplied with `SetImage` have no `src`, so they stay on the node.

A `lazy` element with both width and height declared waits for its first layout
before loading. That keeps a freshly built list from treating every row as
zero-sized and loading all its pictures at once; once placed, only the rows in
the viewport load, and scrolling brings the rest in.

Remote responses (images, SVG, map tiles and subtitles) are also cached on disk
as their compressed bytes, in the platform's cache directory under the app name:
`~/.cache/<app>`, `~/Library/Caches/<app>` or `%LocalAppData%\<app>`, and on
mobile the app's private cache directory. The filename is a SHA-256 hash of the
URL, so query tokens are not written into the path. `Cache-Control`/`Expires`
decide freshness, an expired entry revalidates with `ETag`/`Last-Modified`, a
network failure falls back to the stored copy, and `no-store` is never written.
`App.ImageDiskCache(bytes)` sets the disk budget (128 MB by default; a negative
value disables it). The cache looks after itself: the first use in a run and an
hourly pass remove orphan temp files, entries more than a week past expiry, and
the oldest files over the budget. Browsers have no filesystem here and use their
own HTTP cache.

## From Go

```go
img := w.MustByID[*ui.Image]("cover")
img.Src.Set("https://example.com/other.png")
```

`Src.Set` only updates the string: the bitmap is loaded when the tree is built or
reloaded, not on every property change. Point at the URL in the `.goi` file, or
reload the design after setting it.

`SetImage` is the other path: it takes any `image.Image`, so a generated chart, a
screenshot or a picture decoded elsewhere needs no file and no `src`. Pixels are
converted to straight-alpha RGBA, including sub-images and custom strides.

```go
img.SetImage(gradient(240, 135)) // an image.Image from anywhere
```

Call it from `Bind`, which runs again after every hot reload. The bitmap itself
is not carried over, so a `SetImage` outside `Bind` is lost on the next save.

Every element also accepts the [common properties](/guide/common-properties/).
