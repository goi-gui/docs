---
title: "goi run"
---

`goi run` builds and starts the project in the current directory with hot reload
on.

```sh
goi run
```

It reads [`goi.yaml`](/guide/goi-yaml/), then composes:

```text
go run -tags nofakecgo,<runFlags...>,goi_dev ./<entrypoint>
```

- `runFlags` is the tag list for a development run. It defaults to `[all]`.
  `auto` makes it follow the features the `.goi` files use and restart the run
  when that set changes; see [`auto`](/guide/goi-yaml/#auto). The resolved tags are
  printed at the start and on every restart.
- `entrypoint` is the package directory, `cmd` by default.
- `CGO_ENABLED=0` is set. `nofakecgo` and `goi_dev` are always added;
  `goi_dev` marks a development build for developer-only affordances such as
  the [inspector](/guide/inspector/) shortcut. `goi build` and `goi pack` omit
  `goi_dev`.
- The caller's environment is forwarded to `go`; `CGO_ENABLED` is the only
  value replaced.
- Output and exit status of the app are left alone.

A project without `<entrypoint>/main.go` or without a `goi.yaml` gets a hint from
the command.

## Android device

`-d android` builds the project for a phone plugged in over USB and keeps it in
step with the project while it runs:

```sh
goi run -d android
```

The first run generates an `android/` Gradle project next to `goi.yaml` if there
is none, builds the entrypoint as the `c-shared` library SDLActivity loads,
installs the debug APK and pushes the design to the app's private directory. The
app starts from that copy, so a design edit only has to be pushed again.

- `adb devices -l` lists the phones. With one plugged in it is used directly;
  with several, a terminal prompt asks which one.
- The ABI comes from the device: a phone answers `arm64-v8a`, an emulator on a
  computer `x86_64`, and goi builds the app, SDL3 and the player for that one.
  Switching between a phone and an emulator rebuilds for the other ABI instead
  of installing a package the device cannot run.
- `ANDROID_SERIAL` picks the device without the prompt, the way `adb` reads it.
  Set it to `emulator-5554` (or a phone's serial) when both are connected.

### x86_64 emulators

The emulator on a Linux or Windows machine is `x86_64`, and `goi run -d android`
builds for it the same way it builds for a phone. The GPU modules goi draws
through only register a backend for `android/arm64`, so an x86_64 app needs the
patched goi-gui forks. From the app directory, run:

```sh
sh ../goi/scripts/android-x86_64-deps.sh
```

It adds these replaces to `go.mod`:

```go
replace github.com/gogpu/wgpu => github.com/goi-gui/wgpu v0.35.7-goi.1
replace github.com/go-webgpu/goffi => github.com/goi-gui/goffi v0.6.8-goi.1
```

The wgpu fork also carries the Adreno shader workaround, so an Adreno phone
(where the driver otherwise crashes on naga's storage-array bounds check) can
use the same line without a local patched copy. `goi run` refuses an x86_64
build without both replaces, because the app would otherwise build and panic at
the first frame with `no HAL instance available`. An arm64 emulator, such as the
one an Apple Silicon Mac runs, and every phone, need none of this for x86_64;
only Adreno phones need the wgpu replace.
- A design edit (`.goi`, an image, a locale catalog) is pushed to the device and
  the app reloads it through its own watcher: the edit shows up in about a
  second.
- Any other edit, and every `.go` file, rebuilds the library, the APK and
  reinstalls it, then starts the app again.
- `Ctrl-C` ends the session; the app stays installed.
- The first phone build also builds ffmpeg for Android, which the
  [video player](/components/video/#requirements) needs. It downloads the
  source once, is cached in `~/android-deps/ffmpeg-android`, and adds about
  14 MB to the package; later builds reuse it.

It needs an arm64 phone with USB debugging enabled and, on this computer:

| What | Where |
| --- | --- |
| Android SDK | `ANDROID_HOME`, else `~/Android/Sdk` |
| NDK (29 or newer) | `ANDROID_NDK_HOME`, else the newest under `<sdk>/ndk` |
| Gradle 9 | `GOI_GRADLE`, else `gradle` in `PATH`, else `~/android-deps/gradle-*` |
| SDL3 Android package | `GOI_SDL3_AAR`, else the newest `*.aar` in `~/android-deps/sdl3-android` |
| JDK for Gradle | `JAVA_HOME`, else `/opt/android-studio/jbr` |

A missing piece is named in the error, so the command says what to install
rather than failing inside Gradle.

The generated `android/` is a normal Gradle project: edit it if the app needs an
activity of its own, a permission or a different icon. `goi run -d android`
leaves an existing directory alone, and only adds what is missing.

The phone app looks like the design from the first pixel:

- the launcher icon and Android 12's splash icon come from `goi.yaml`'s `icon:`,
  resampled into one PNG per density and an adaptive icon for Android 8+; a
  project that names none gets the goi mark instead of the Android robot.
- the window background is the framework's surface role in the light and dark
  schemes, and the generated activity keeps its own splash, the icon on that
  colour, over the surface until the app has presented a frame. Android drops
  the system splash as soon as the activity draws, so without it the bare
  surface showed through for about a second before the design was up.
- coming back from the background redraws: Android hands over a new surface, and
  the renderer is pointed at it instead of presenting into the one it lost.
- the design draws edge-to-edge, under the status and navigation bars, and pads
  with `app.statusBarHeight` and `app.navigationBarHeight` when it wants to keep
  clear of them. A design that does neither keeps the whole window, which is what
  a full-bleed picture or a gradient behind the bars wants. Android 10 keeps its
  safe-area layout and the design reads zero.
- the bar icons follow the design: the framework measures the colour behind each
  bar and asks Android for light or dark icons to match, again when the backdrop
  scrolls or a picture changes. `Window.barIcons` forces the choice.
- a dark-mode or language change reaches the running app instead of restarting
  it: `theme: app.systemMode` and `app.systemLanguage` follow the phone, and a
  hot-reloaded design keeps its state.
- the design sits above the keyboard rather than behind it, and it moves there
  with the keyboard: the surface keeps the whole window, so the layout eases its
  client area up over the same quarter second the keyboard slides instead of
  snapping a frame ahead of it. A design's own background still reaches the
  screen edge behind the keyboard. A keyboard the system takes away (back, or
  the keyboard's own hide button) makes the focused field let go, so it does not
  come back into a field that can no longer be typed into.

The app id in `goi.yaml` is the Android application id, and the entry point needs
no Android code of its own: a development build writes a `SDL_main` for the
package, which prefers the pushed design over the embedded one and otherwise
runs the same `main` the desktop build runs.

This is the development build. For a package to install or upload, see
[Packaging an Android app](/guide/pack/#android): `goi pack --os android` builds a
release APK and AAB with the design embedded and no development log.

## iOS Simulator

`-d ios` builds the Go c-archive and the generated `ios/` Xcode project, installs
the app in the iOS Simulator, and keeps the design hot-reloaded while it runs:

```sh
goi run -d ios
goi run -d ios --ios-device "iPhone 16 Pro"
```

The Simulator defaults to a booted iPhone, then the newest available iPhone or
iPad; `--ios-device` takes a Simulator name or UDID. A design edit is pushed and
reloaded in place, a Go edit rebuilds the archive and app and relaunches it, and
`Ctrl-C` ends the session. The first run creates `ios/` next to `goi.yaml` if it
is absent and leaves an existing project alone; generated `Info.plist` and
`Goi.entitlements` come from `goi.yaml`'s `ios:` block until their generated
marker is removed.

iOS builds run only on macOS with Xcode, the iOS SDK/Simulator runtime and
Xcode's Metal toolchain; the Go side is a cgo c-archive and the first run
downloads the pinned SDL3 source once to build `SDL3.framework`. See
[Requirements](/guide/requirements/#ios) for the full toolchain and what
`goi doctor` reports. A physical-device run or device `.ipa` additionally needs
an Apple Developer team (`ios.team`) and a connected trusted iPhone; the
Simulator path needs neither.

## Development logs

`goi run` turns the framework's own logs on. It sets:

```text
GOI_DEBUG=TRUE
LOGGER_OUTPUT_FORMAT=logfmt
```

Only the framework's lines are affected. The app's own output, including its own
logger, is untouched. Routine messages are debug level, so a normal run prints startup and window
loading only because `GOI_DEBUG` is on:

```text
DBG ui: starting service=goi
DBG ui: window loaded file=ui/Main.goi service=goi took=98.2ms
```

Set `GOI_DEBUG` yourself to keep them quiet:

```sh
GOI_DEBUG=FALSE goi run
```

An explicit value wins, so `GOI_DEBUG=FALSE` and `GOI_DEBUG=0` both disable the
lines. `LOGGER_OUTPUT_FORMAT=logfmt` is sent by `goi run` regardless of the
environment, so a run always uses that format.

A phone has no console, so `goi run -d android` holds the development build's
output in the app's private `files/goi.log` and prints it in this terminal as it
grows. That covers the framework's lines and the app's own `fmt.Println`. After
the session, `adb shell run-as <id> cat files/goi.log` reads the same file.

The same switch works on a built app. [`goi build`](/guide/build/) leaves the logs
off by default, and the operator can turn them on:

```sh
GOI_DEBUG=TRUE ./dist/linux-amd64/myapp
```

A built app does not get `LOGGER_OUTPUT_FORMAT=logfmt` from `goi build`; set it
if that format is wanted. A Windows build uses `-H windowsgui`, so it is a
GUI-subsystem executable with no console: `GOI_DEBUG` lines have nowhere to go
there. Build on another platform, or use a manual `go build` without that flag,
when the Windows logs themselves are what is being debugged.

`DEBUG_UI=TRUE` is a separate switch: it logs every input event except pointer
motion. It is useful when a click, a key or a focus change is not reaching the
element you expect, and it works without turning the rest of the framework's
debug lines on.

`ui.SetLogger` sends the framework's lines to a logger the app owns instead:

```go
ui.SetLogger(myLogger) // *logger.Logger from github.com/ksckaan1/logger
defer ui.SetLogger(nil) // back to the default, which follows GOI_DEBUG
```

The logger is the same module `goi run` configures with
`LOGGER_OUTPUT_FORMAT`; passing nil restores the default.

## Hot reload

Hot reload is automatic: `goi run` watches the `assets` directory, including
subdirectories created after startup, so editing a `.goi` file rebuilds the tree,
carries over the state the framework owns and runs `Bind` again. Application
state must therefore live outside `Bind`.

Values set with `Store.SetData` and handlers registered with `Store.SetHandler` are
carried into the new tree, so a page keeps its data and keeps responding while
you edit it. `Bind` still runs afterwards and may update or replace them. If an
edit changes a store declaration's type, the carried value no longer fits:
it is reset to its zero value and a warning says which variable it was.

No Go code is involved, and there is no switch to set. `goi build` copies the
design into the binary and skips the watcher, so development reloads and a
shipped app stay in one project without separate builds.

The browser build has its own path: [`goi serve`](/guide/browser/#development-server)
streams design and i18n edits into the open page with the same state carry-over,
and rebuilds the wasm for a Go change.
