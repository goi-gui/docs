---
title: "goi"
sidebar:
  label: "Introduction"
---

A declarative GUI framework for Go, rendered with WebGPU on Linux (Wayland and
X11), Windows, macOS, Android, iOS and the web.

goi describes a window in `.goi` files: elements, properties, ids, `if`/`else`
and `for` loops. Go finds elements by id, holds the state and attaches the
behaviour. Hot reload is built in: edit a `.goi` file and the open window updates
without a restart. One project builds for every supported platform, drawing
through Vulkan, Direct3D 12, Metal or browser WebGPU.

The components and the design language follow
[Material 3 Expressive](https://m3.material.io/blog/building-with-m3-expressive):
expressive colour, type, shape and motion, with light and dark schemes.

```goi
// assets/ui/Main.goi

store App {
	Count   int
	onInc   func()
	onDec   func()
	onReset func()
}

Window {
	title: "Counter"

	Column {
		crossAxisAlign: center
		mainAxisAlign:  center
		gap:            20

		Text {
			text: "Counter"
			role: titleLarge
		}

		Row {
			gap:            20
			crossAxisAlign: center
			mainAxisAlign:  center

			Button {
				label:    "-"
				onClick:  store.App.onDec
				disabled: store.App.Count == 0
			}

			Text {
				text: formatf("%02d", store.App.Count)
				role: displayLarge
			}

			Button {
				label:   "+"
				onClick: store.App.onInc
			}
		}

		IconButton {
			icon:     refresh
			onClick:  store.App.onReset
			disabled: store.App.Count == 0
		}
	}
}
```

```go
app, _ := ui.NewApp()
win, _ := app.LoadWindow("ui/Main.goi")

// count lives outside Bind: Bind runs again after every hot reload
count := 0

win.Bind(func(w *ui.Window) error {
	w.Store("App").SetData("Count", count)
	w.Store("App").SetHandler("onInc", func() {
		count++
		w.Store("App").SetData("Count", count)
	})
	w.Store("App").SetHandler("onDec", func() {
		count--
		w.Store("App").SetData("Count", count)
	})
	w.Store("App").SetHandler("onReset", func() {
		count = 0
		w.Store("App").SetData("Count", count)
	})
	return nil
})

app.Run()
```

`SetData` feeds `store.App.Count`; `SetHandler` supplies the body a store call
runs. The label follows the value without a manual repaint.

## Install

Install the CLI, then the tools it uses:

```sh
go install github.com/goi-gui/goi/cmd/goi@latest
goi setup
goi doctor
```

`goi setup` installs `goipls` (the editor language server) and `goifmt` (the
`.goi` formatter). `goi doctor` checks those tools, the Go toolchain, the SDL3
runtime library and the GPU backend. Run `goi setup` once on a new machine; see
[the goi command](/guide/cli/).

goi runs on Linux (Wayland and X11), Windows, macOS, Android, iOS and the
browser. Desktop and browser builds are cgo-free: the window layer loads SDL3 at
run time through purego, so there is no C compiler, `pkg-config` or SDL3
development package to install; Linux, Windows and macOS only need the SDL3
runtime library. The browser target needs a WebGPU-capable browser. Android
development and packaging use the Android SDK, NDK, Gradle and a JDK; the
generated package bundles SDL3. iOS builds run on macOS with Xcode, the iOS
SDK/Simulator runtime and Xcode's Metal toolchain, and use Go's cgo iOS port.
See [Requirements](/guide/requirements/) for every platform's prerequisites.

```sh
# Linux (the runtime package; libsdl3-0 on Debian/Ubuntu, sdl3 on Arch)
sudo apt install libsdl3-0

# macOS
brew install sdl3

# Windows: put SDL3.dll next to the executable
```

The same binary asks SDL which video driver it got and draws through Vulkan
(Wayland, X11), Direct3D 12 (Windows) or Metal (macOS and iOS); no GPU SDK is
needed beyond the driver. The wasm build draws through browser WebGPU, and an
Android phone package runs the same Vulkan renderer.

## Start a project

```sh
mkdir hello
cd hello
goi init --name hello --id com.example.hello --module example.com/hello
goi run
```

`goi init` asks for any value a flag did not give, then writes a `cmd/main.go`,
a [`goi.yaml`](/guide/goi-yaml/), a Go module and the `hello` example under
`assets/`: the goi logo and a greeting. `cmd/main.go` loads it through
`app.LoadWindow("ui/Main.goi")`, and
`goi run` reads the development tags from `goi.yaml`. See
[goi init](/guide/init/) and [goi run](/guide/run/).
Android and iOS targets use `goi run -d android` or `goi run -d ios`; see
[Requirements](/guide/requirements/) for their toolchains.

When the app is ready, build it:

```sh
goi build
```

That writes `dist/<os>-<arch>/<name>` for the host. `--os` and `--arch` choose
another target; the release tags come from `buildFlags`. See
[goi build](/guide/build/).

## Start here

- [Requirements](/guide/requirements/) — the Go version, runtime libraries and
  toolchains needed to develop and build on every supported platform.
- [.goi syntax](/syntax/) — the language reference: declarations, imports,
  props, slots and literals.
- [Conditionals](/guide/conditionals/), [responsive](/guide/responsive/) and
  [states](/guide/states/) — a property per condition, window width or
  interaction state, nested together.
- [Loops](/guide/loops/) — repeating elements from a list.
- [Store](/guide/store/) — passing values and handlers from Go.
- [Events](/guide/events/) — the handler properties and their Go subscriptions.
- [Async work](/guide/async/) — updating the UI from a goroutine with `App.Post`.
- [Finding elements](/guide/finding-elements/) — `ByID`, `MustByID` and
  `Descendant`.
- [Fragments](/guide/fragments/) — splitting a design across files with props,
  children and named slots.
- [Translations](/guide/i18n/) — `t(...)` from JSON catalogs in an `i18n`
  folder, with a language switch from Go.
- [Assets](/guide/assets/) — the `assets` container, `goi://` paths and embedded files.
- [Common properties](/guide/common-properties/) — the box every element shares.
- [Scrolling](/guide/scrolling/) — offsets, snap points and auto-scroll.
- [Colours](/guide/colours/), [Theming](/guide/theming/) and
  [Fonts](/guide/fonts/) — the visual language.
- [Components](/components/) — every element, grouped by purpose, with a
  `.goi` example and its properties.
- [Browser](/guide/browser/) and [Mobile](/system/mobile/) — the WebAssembly
  target, `goi serve`, and the phone APIs.
- [Icons](/icons/) — every Material Symbols name the renderer can draw.
- [Zed extension](/ide-extensions/zed/) and [VS Code extension](/ide-extensions/vscode/) —
  highlighting, completion and diagnostics for `.goi` files in either editor.
- [Troubleshooting](/guide/troubleshooting/) — the common startup, layout and
  runtime failures.
