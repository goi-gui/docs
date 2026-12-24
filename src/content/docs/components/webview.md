---
title: WebView
---

A native system web view embedded in the window: **WebKitGTK** on Linux,
**WebView2** on Windows, **WKWebView** on macOS, the system **WebView** on
Android, and an **iframe** cropped over the canvas in a browser. The engine
draws the page and handles pointer and keyboard input itself, and Go can load
URLs, run JavaScript and receive messages from the page.

[All components](/components/)

<p align="center">
  <img src="/img/components/webview-light.png" alt="WebView in light mode" style="max-width:45%; height:auto; margin:0 1%;" />
  <img src="/img/components/webview-dark.png" alt="WebView in dark mode" style="max-width:45%; height:auto; margin:0 1%;" />
</p>

## In a `.goi` file

```goi
WebView {
	src:    "https://example.com"
	width:  720
	height: 420
}
```

An embedded page uses the design's asset container and keeps its relative CSS,
scripts and images:

```goi
WebView {
	src:    "goi://ui/docs/index.html"
	width:  720
	height: 420
}
```

Inline content needs the `html` property instead. It is rendered by the same
engine, so relative links resolve against `baseURL`; `Reload` reloads that
inline HTML and its `baseURL`:

```goi
WebView {
	width:  520
	height: 320
	html:   "<h2>Hello from goi</h2><p>This is a native web view.</p>"
}
```

## Properties

| Property | Type | Notes |
|---|---|---|
| `src` | string | an `http(s)` URL or a `goi://` embedded asset; ignored when `html` is set |
| `html` | string | inline HTML; takes precedence over `src` |
| `baseURL` | string | base for relative links and scripts in `html` |
| `userAgent` | string | the user agent the view presents; the engine's default when empty |
| `zoom` | number | page zoom, `1` by default |
| `devtools` | bool | enable the engine's developer tools; meant for development |
| `keepAlive` | bool | keep the page loaded when it scrolls out of view or is hidden instead of destroying and reloading the native view; `false` by default |

## From Go

```go
browser := ui.MustByID[*ui.WebView](w, "browser")

// The page posts with window.webkit.messageHandlers.goi.postMessage(...).
browser.OnMessage(func(msg string) {
	fmt.Println("page:", msg)
})

browser.Load("https://example.com/docs")
browser.SetHTML("<p>Second page</p>", "https://example.com/")
browser.Reload()
if browser.GoBack() {
	// the view had history to go back to
}
browser.Eval("document.title")
```

The bridge carries a string and nothing else. It is reachable from every frame
of the page, including a third-party iframe, and the sender cannot be told
apart: treat every message as untrusted input, or only load content you
control.

The bridge channel is named `goi`. On Linux and macOS a page sends a string
with:

```js
window.webkit.messageHandlers.goi.postMessage("ready");
```

WebView2 has its own channel object, so a page that runs on Windows uses:

```js
window.chrome.webview.postMessage("ready");
```

Android's WebView has a JavaScript interface instead, named `goiHost`:

```js
window.goiHost.postMessage("ready");
```

The Android backend also installs a shim so the WebKit form keeps working, and
the portable snippet below picks whichever exists:

```js
(window.chrome?.webview?.postMessage ?? window.webkit?.messageHandlers?.goi?.postMessage)
	?.call(window.chrome?.webview ?? window.webkit?.messageHandlers?.goi, "ready");
```

## Limits

The web view is a **native layer above the GPU surface**, not a painted node:

- It always sits above the rest of the design. A `Dialog`, `Popover` or menu
  cannot draw over it.
- It cannot follow a rotation, a scale or a partial opacity. A `WebView` under
  those is hidden rather than drawn in the wrong place. A partially visible
  `WebView` is clipped to its scrolling or clipping viewport and scrolls with
  the page.
- Layout, scrolling and pointer input are handled by the engine; a Go
  `onClick` on the view itself does not fire. Use the page for interaction.
- On Linux the view needs a Wayland session and the WebKitGTK 4.1 runtime
  (`libwebkit2gtk-4.1-0` on Debian, `webkit2gtk-4.1` on Arch).
- On Android a `goi://` page is extracted from the design into the app's own
  temporary directory and loaded as a `file://` page, so its relative CSS,
  scripts and images travel with it; the system view needs no runtime, and the
  page's own keyboard is the phone's. `devtools` does nothing there, and `zoom`
  takes effect on the next load.
- On Android the view behaves like the browser the phone ships: `alert`,
  `confirm` and `prompt` are real dialogs, a file input opens the document
  picker, and a site's camera or microphone request is granted only when the
  app itself holds that permission (declare it in `goi.yaml` and ask for it with
  `ui.RequestPermission`). A link the page opens with another scheme (`mailto:`,
  `tel:`, a custom one) goes to the app that handles it; `http` and `https`
  pages stay inside the view, and a `target="_blank"` page loads in the same
  view rather than in a window of its own.
- On Windows the view needs the Edge WebView2 runtime, which current Windows 10
  and 11 install by default. No loader DLL has to ship with the app.
- On Linux the page's context menu and a `<select>` menu are drawn inside the
  view, at the click or over the control, and their choice goes back to the
  page. The context menu leaves out rows this backend cannot run (spelling
  suggestions, font and media entries). Other native pickers (the calendar of
  a date input, a colour chooser) are still separate GTK windows and may not
  appear over the view on Wayland; a custom in-page control avoids that.
- `devtools` enables the engine's inspector: the WebKit setting on Linux and
  macOS, the WebView2 setting on Windows. Treat it as a development toggle.
- In a browser the view is a real `<iframe>` positioned over the canvas and
  cropped by its clipping ancestors, so it follows scrolling and partial
  visibility. Cross-origin pages still obey the browser's framing rules
  (`X-Frame-Options`, CSP); a page that refuses framing shows the browser's
  block. Inline `html` gets a small bridge script for
  `window.webkit.messageHandlers.goi.postMessage` (and `window.goi.postMessage`)
  that forwards to `OnMessage`; a loaded page can call `parent.postMessage`.
  A `goi://` page becomes a blob URL for the requested file only, so sibling
  relative assets are not extracted; use inline HTML or absolute URLs there.
  `devtools` and `userAgent` are no-ops; `goi://` pages need no extra build tag
  because the iframe backend is always present in a browser build.
- When the view cannot be created, the placeholder stays and the error reaches
  `App.OnError`, so a missing runtime is visible instead of a silent blank box.
- The Windows and macOS backends are implemented and cross-compiled, but have
  not been exercised on real hardware yet. Report a problem if one shows up;
  Linux is the verified backend.

## Build

The component is an optional feature. Build with the `webview` tag, or `all`:

```sh
goi build --tags webview
```

The platform libraries are loaded at run time through purego, so the build
stays cgo-free and needs no headers or `pkg-config`. A design that uses a
`WebView` without the tag parses and shows the placeholder on desktop and
Android; the browser build's iframe backend needs no tag. The app still runs.
