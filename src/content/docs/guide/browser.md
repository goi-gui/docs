---
title: "In the browser"
---

A goi app builds to WebAssembly and runs in a canvas. The design file, the tree,
layout, painting and text are the same code as on the desktop: the browser swaps
the window layer and the WebGPU backend, and nothing else.

```sh
goi build --os js --arch wasm
```

For development, [`goi serve`](#development-server) builds the same target and
keeps the open page in step with the design.

That writes `dist/js-wasm/<name>.wasm` with the design embedded, just like a
desktop build. Put the page next to it and copy the runtime shim:

```sh
cd dist/js-wasm
cp "$(go env GOROOT)/lib/wasm/wasm_exec.js" .
python3 -m http.server
```

The page is then available at `http://localhost:8000`. WebGPU needs a secure
context, so `http://localhost` works and a plain-HTTP host name does not.

## The page

The browser has no window, so the page's canvas is the window:

```html
<!doctype html>
<html>
<head>
<meta charset="utf-8">
<style>
	html, body { margin: 0; height: 100%; }
	canvas { width: 100%; height: 100%; display: block; }
</style>
</head>
<body>
<canvas></canvas>
<script src="wasm_exec.js"></script>
<script>
	const go = new Go();
	WebAssembly.instantiateStreaming(fetch("myapp.wasm"), go.importObject)
		.then((result) => go.run(result.instance));
</script>
</body>
</html>
```

Copy `wasm_exec.js` from your Go installation:

```sh
cp "$(go env GOROOT)/lib/wasm/wasm_exec.js" web/
```

- The stylesheet sizes the window. A `canvas { width: 100%; height: 100% }` fills
  the page, and changing the page's size resizes the app; a canvas with no size
  of its own falls back to the design's `width` and `height`.
- If the page has no `<canvas>`, one is created and appended to `<body>`.
- The canvas becomes a WebGPU context; a browser without WebGPU shows nothing.

## Waiting for the first frame

The canvas is blank until the wasm module starts and presents its first frame.
The framework dispatches a `goi-ready` event on the canvas at that point, once,
so a page can cover the gap with its own loading indicator:

```html
<div id="goi-loading" role="status" aria-live="polite" aria-label="Loading">
	<div class="spinner" aria-hidden="true"></div>
</div>
<canvas id="hero"></canvas>

<style>
	#goi-loading {
		position: fixed; inset: 0; display: grid; place-items: center;
		background: #f6f3fb; transition: opacity .2s ease;
	}
	#goi-loading.done { opacity: 0; pointer-events: none; }
	.spinner {
		width: 48px; height: 48px; border-radius: 50%;
		border: 4px solid #e8def8; border-top-color: #6750a4;
		animation: spin .9s linear infinite;
	}
	@keyframes spin { to { transform: rotate(360deg); } }
</style>

<script src="wasm_exec.js"></script>
<script>
	const canvas = document.getElementById("hero");
	const loading = document.getElementById("goi-loading");
	canvas.addEventListener("goi-ready", () => {
		loading.classList.add("done");
		loading.setAttribute("aria-hidden", "true");
	}, { once: true });

	const go = new Go();
	WebAssembly.instantiateStreaming(fetch("app.wasm"), go.importObject)
		.then((result) => go.run(result.instance));
</script>
```

The event fires on the canvas that presented the frame and bubbles, so a page
with several apps can listen once on `document` and hide the loader that matches
`event.target`. If the app cannot start, no frame is presented and the loader
stays, which is the honest state to show.

## Choosing the canvas

An app takes the first canvas on the page that another app has not already
claimed. When the page has none, one is created and appended, so a page can be
as small as the script. The Go call is just:

```go
win, err := app.LoadWindow("app.goi")
```

Canvas order is app order. To show two apps on one page, put two canvases in the
document and start one Go instance per canvas; the first instance takes the
first canvas, the second takes the next. Each needs its own WebAssembly
instance, because an instance has one window:

```html
<canvas id="hero"></canvas>
<canvas id="sidebar"></canvas>
<script src="wasm_exec.js"></script>
<script>
	async function start(src) {
		const go = new Go();
		const result = await WebAssembly.instantiateStreaming(fetch(src), go.importObject);
		go.run(result.instance);
	}
	start("hero.wasm");
	start("sidebar.wasm");
</script>
```

Two apps in one page cost two Go runtimes and two WebGPU devices. For a page
that only needs one, keep one canvas.

Each canvas is a tab stop: a press moves the keyboard to it, and only that app
hears the keys, so several apps on one page do not type at once. The browser
draws its own focus ring around a focused canvas; `canvas:focus { outline: none }`
turns it off when the app's own focus ring is enough.

The wasm file, `wasm_exec.js` and `index.html` are the whole page; serving that
directory is enough. `goi build` adds `buildFlags` and embeds the design, so the
browser and desktop builds start from the same `goi.yaml`.

## Installable and offline

`goi build --os js --arch wasm` writes a complete installable site into
`dist/js-wasm/` beside the wasm:

- `index.html` — a full-viewport canvas page with a small loading overlay that
  fades on `goi-ready`, the WebAssembly loader and service-worker registration.
- `wasm_exec.js` — copied from Go's `GOROOT`.
- `manifest.webmanifest` — standalone display, the app name, id from
  `goi.yaml` and 192px/512px icons.
- `icon-192.png` and `icon-512.png` — resized from the project's `icon:` file,
  or a generated purple mark when the project has no usable icon.
- `service-worker.js` — precaches the page, wasm, shim, manifest and icons.
  Navigation requests use the network first and fall back to the cached
  `index.html`; other same-origin GET requests use the cache first and fill it
  from the network. The cache name includes a hash of the wasm, manifest and
  icons, so a new build replaces the old cache on the next online visit.
- `<name>.wasm` — the same browser build as before.

Serve the directory over HTTPS (or `http://localhost` for testing) to get the
service worker and install prompt. After the first load, opening the app
offline shows the cached page and wasm; an online load refreshes the
navigation cache for the next visit. The development server (`goi serve`) does
not write these production sidecars because it serves its own hot-reload page.

Your own `index.html` or asset files with the same names in the output
directory are overwritten by the next browser build; put custom pages outside
`dist/js-wasm/` or build with your own script if you need a hand-written shell.

## What a design can rely on

Everything the painter draws works the same way: shapes, gradients, shadows,
text and icons, images and SVG, charts, `backdropBlur`, animation. Input works
through the DOM:

| Desktop | Browser |
| --- | --- |
| mouse move, press, release | `mousemove`, `mousedown`, `mouseup` on the canvas, and `mouseup` on the page so a drag that leaves the canvas still ends |
| right click | `mousedown` button 2 plus `contextmenu` suppressed, so an in-app `ContextMenu` is not covered by the browser menu |
| wheel | `wheel`, with `Shift` for a sideways gesture; `deltaMode` lines and pages are normalized |
| pinch | `Ctrl`+wheel (trackpad pinch) and Safari `gesturestart`/`gesturechange` |
| dropped files | `dragenter`/`dragover`/`drop`, stored as a `goi://picked/drop-N/name` src |
| typing | `keydown` for named keys and plain letters, an invisible textarea for text and the input method; AltGr and Ctrl+Alt text are left to the browser |
| focus, blur | `focus`, `blur` on the page |
| system theme | `prefers-color-scheme` |
| reduced motion | `prefers-reduced-motion` |
| notification, vibration | `Notification`, `navigator.vibrate` |
| share | `navigator.share` |
| keep screen on | Screen Wake Lock |
| save a file | `SaveBytes`, `SavePDF`, `SaveVectorPDF`, `Camera.SavePhoto` start a download |
| web view | an `<iframe>` cropped over the canvas |

`Copy`, `Paste` and `Cut` use the page's clipboard: `SetClipboard` writes through
`navigator.clipboard` and keeps a local copy, and Ctrl/Cmd+V reads
`navigator.clipboard.readText` before delivering the key, so text copied in
another tab pastes correctly. The page's own `copy`/`paste` events remain as the
fallback when the clipboard API is unavailable or refused.

`ui.Notify` requests notification permission when it is still undecided and
posts through `Notification` (or the service worker on mobile browsers that
require it). `ui.NotifyAt`/`ui.CancelNotification` use Go timers while the page
is open.

## Picking a file

A browser cannot block on a dialog, so the picker is a callback:

```go
app.PickFiles(func(files []string) {
	if len(files) > 0 {
		preview.Src.Set(files[0]) // `goi://picked/0/photo.png`
	}
}, ui.DialogFilters(ui.FileFilter{Name: "Images", Patterns: []string{"*.png", "*.jpg"}}))
```

The same call works on the desktop, where the native dialog runs off the UI
goroutine. Each chosen file gets a `goi://picked/…` src that every reader
understands, so an `Image`, a `Video` or a caption file can take one directly.
The prefix is the constant `ui.PickPrefix`, for code that wants to test a src:

```go
if strings.HasPrefix(src, ui.PickPrefix) {
	// a file the user picked this session
}
```

`ui.OpenFile`, `ui.OpenFiles`, `ui.SaveFile` and `ui.OpenFolder` still exist for
desktop code, but they return an error in a page because they need a local path,
and `ui.DialogsAvailable()` is `false` there. `ui.SaveBytes(name, data)`
downloads the bytes under `name` instead.

Dropping files from the desktop onto the canvas delivers them as `goi://picked/`
srcs too, so `Window.OnDropFile`, `DropTarget.OnDropFile` and a Flex's
`onDropFile` work with the same readers as `app.PickFiles`.

## Media

`Audio` and `Video` play through the page's own decoder: a hidden `<video>` or
`<audio>` element holds the file, and the frame loop copies its picture into the
node's bitmap. Paint, hover, the control bar and fullscreen therefore behave the
way they do on the desktop, with the browser's container support, its hardware
decoding and its audio device — no ffmpeg on the machine.

- A `goi://…` asset or a picked file becomes a blob URL, so a design's `src`
  works unchanged; an `http(s)` URL is used as written.
- A live feed plays when the browser can play it, and the scrubber follows the
  element's clock.
- Subtitles are parsed and drawn by goi, so an SRT behaves as it does on the
  desktop.
- `audioTrack` is recorded but does not switch a stream: a page cannot select an
  embedded audio track.
- `ui.MediaAvailable()` is `true`: the browser's element plays the file even
  though there is no ffmpeg binary.
- When the tab hides, running players pause like a phone going home and resume
  when it returns, except an audio player with `session: true`.
- A refused unmuted autoplay is reported back on the node as paused instead of
  retrying every frame; play it from a click or start it muted.

## Web views

A `WebView` in a browser is an `<iframe>` positioned over the canvas and cropped
by its clipping ancestors, so scrolling and partial visibility work as they do on
the desktop. Inline `html` gets a small bridge script that installs
`window.webkit.messageHandlers.goi.postMessage` (and `window.goi.postMessage`)
and sends strings to `WebView.OnMessage`; a loaded page can also call
`parent.postMessage`. The bridge callback runs on the UI goroutine like the
native backends.

Cross-origin pages still obey the browser's framing rules: a site that sends
`X-Frame-Options` or a restrictive `Content-Security-Policy` cannot be shown.
`goi://` pages become blob URLs for the requested file only, so relative assets
next to an embedded HTML file are not resolved; inline HTML with absolute or
data URLs is the reliable form.

## Keyboard and the input method

Typing goes through an invisible `<textarea>` that the window keeps off screen
and moves under the caret, which is what gives the browser's input method
somewhere to compose:

- a printable key types into that element and its `input` event commits the text,
  so dead keys, AltGr and a composition all take one path;
- `compositionstart`/`compositionupdate`/`compositionend` become the same preedit
  and commit calls SDL's IME produces, so `Preedit` and `CommitText` behave
  identically on both platforms.

## What it cannot do

- **Blocking path dialogs.** `ui.OpenFile`, `OpenFiles`, `SaveFile` and
  `OpenFolder` need a local path; use `app.PickFiles` or `ui.SaveBytes`.
- **Window management.** Minimize, resize edges and size limits are recorded
  and reported back, but the tab is the window: `SetFullscreen` asks the browser
  for fullscreen on the canvas, maximize uses fullscreen while it stands, and
  minimize is a no-op. Browser fullscreen changes (including Escape) are read
  back from the document.
- **More than one window.** One canvas per page is the model.
- **Switching an embedded audio track.** `audioTrack` is recorded only.
- **Secure keyring storage.** `ui.SecureStore` returns
  `ui.ErrSecureUnsupported`; a page has no non-plaintext keyring.
- **System tray, native application menu and Mermaid.** Tray and menu return
  their unsupported errors (use the in-app `Menubar`); Mermaid has no wasm
  rasterizer.
- **Closed-app persistence.** Background jobs and scheduled notifications run
  while the page is open; a browser cannot wake a closed page.

## Frames

The app paints on every `requestAnimationFrame`, so an animation follows the
display and a hidden tab stops painting (the browser throttles it). A desktop
build waits for something to change instead, which is why an idle desktop app
sits at 0% CPU and a browser tab does not.

## Development server

`goi serve` builds the browser target, copies `wasm_exec.js` next to it and
starts a small server:

```sh
goi serve
# goi: serving http://127.0.0.1:8080
```

The page is `index.html` at the project root. Without one, the server writes a
minimal page for the built wasm. `--port` and `--host` change the address; the
default host is local only, and a non-loopback `--host` prints a warning because
the server has no authentication. From the project root only page assets are
served — HTML, CSS, JavaScript, fonts, images and media — so `go.mod`,
`goi.yaml` and the Go sources stay private; design files reach the page through
the hot-reload stream, not as file requests.

Editing a `.goi` file or an i18n catalog updates the live page without a reload.
The tree is rebuilt through the same path as a desktop hot reload, so Go state
held outside `Bind` survives, along with focus, text field contents and scroll
position. An edit that adds a component needing an optional feature tag rebuilds
the wasm instead, because the tag set is chosen at build time.

The reload client is part of the framework, so the project's
`github.com/goi-gui/goi` dependency has to be a version with this feature. A
project on an older version still gets a working server: `goi serve` warns and
falls back to rebuilding the wasm and reloading the page for design edits.
Update the dependency to get the state-preserving path.

A Go change cannot update the running wasm, so it rebuilds the file and reloads
the page. The same happens for other assets, such as images or fonts, whose
bytes the wasm embeds.

The server injects a small marker into the page. A `goi build` page has no
marker, so a shipped browser app never opens a development stream.

## Serving it

A `.wasm` file is served as `application/wasm` so
`instantiateStreaming` can stream it; most static servers get that right, and a
server that does not can fall back to `instantiate`. There is nothing else to
configure: no runtime, no JavaScript API to bind.
