---
title: "Requirements"
sidebar:
  label: "Requirements"
---

Go 1.27.3 or newer is required. Install the CLI and its companion tools once:

```sh
go install github.com/goi-gui/goi/cmd/goi@latest
goi setup
```

`goi setup` installs `goi`, `goipls` and `goifmt`. `goi doctor` reports the
toolchain, GPU backend, runtime libraries and platform packagers it finds on the
machine. The sections below list what each platform needs for development
(`goi run`) and release builds.

The desktop and browser targets are **cgo-free**: they set `CGO_ENABLED=0` and
use `nofakecgo`, and need no C compiler, SDL development package or
`pkg-config`. Android and iOS are the two native mobile toolchains; they build
native code with the NDK and Xcode respectively. A first build on any platform
may need network access for Go modules, the SDL3 runtime or source archive, and
packaged apps' runtime libraries.

## Linux

### Development and `goi build`

- Install the SDL3 runtime library. The Debian/Ubuntu runtime package is
  `libsdl3-0`, Fedora ships `SDL3`, and Arch ships `sdl3`. The `-dev` package,
  headers and `pkg-config` are not needed.
- Have a working Vulkan driver/loader for the GPU. No GPU SDK is required beyond
  the driver.
- Build and run as usual with `goi build --os linux --arch amd64` or
  `--arch arm64`; the host target is the default.

### Packaging

- `goi pack --os linux` runs on a Linux host and writes an AppImage.
- Install `appimagetool` on `PATH` or pass `--appimagetool`. If its AppImage
  needs FUSE, install FUSE or run it with `APPIMAGE_EXTRACT_AND_RUN=1`.
- A new project created with `goi init` already has the required icon.

## macOS

### Development and `goi build`

- Install SDL3 with `brew install sdl3`. Homebrew's prefix is found automatically;
  for an SDL3 installed elsewhere set `GOI_SDL3_PATH` to the library file.
- A Metal-capable Mac and GPU driver are required. No C compiler, SDL development
  package or `pkg-config` is needed for a desktop build.
- `goi build --os darwin --arch arm64` (or `amd64`) can also be cross-built from
  another host.

### Packaging

- `goi pack --os darwin` assembles a `.app` on any host. A Mac signs the bundle
  ad hoc when packing; for local runs on a Mac without a Developer ID, see the
  signing notes on [Packaging](/guide/pack/#the-macos-app).
- Distribution signing and notarization are outside `goi pack` and need an Apple
  Developer ID certificate on a Mac.

## Windows

### Development and `goi build`

- Put `SDL3.dll` next to the executable or on `PATH`. It comes from the SDL3
  release archive or MSYS2's `mingw-w64-x86_64-sdl3` package.
- Have a Direct3D 12 or Vulkan-capable GPU driver.
- No MSYS2 shell, C compiler, SDL development files or `pkg-config` are needed to
  build. `goi build --os windows --arch amd64` (or `arm64`) can be cross-built
  from any host; the build links the GUI subsystem so a double-click opens no
  console.

### Packaging

- `goi pack --os windows` writes an NSIS installer; install NSIS and make
  `makensis` available on `PATH` or pass `--makensis`. It can cross-build from
  Linux or macOS.
- The installer bundles `SDL3.dll` when it is not disabled with `--no-sdl`.

## Browser (WebAssembly)

### Development

- Use `goi serve` for the development server with hot reload. It needs no SDL3
  library or native C toolchain.
- The browser must support WebGPU and the page must be served from a secure
  context: `http://localhost` or HTTPS.

### Build

- `goi build --os js --arch wasm` writes `dist/js-wasm/<name>.wasm` with the
  design embedded, plus the PWA sidecars. No SDL3 runtime, native compiler or
  `pkg-config` is needed.
- Serve the generated files over HTTP(S) with a page and Go's `wasm_exec.js`;
  see [In the browser](/guide/browser/).

## Android

### Development (`goi run -d android`)

- Install the Android SDK (found through `ANDROID_HOME`, otherwise
  `~/Android/Sdk`), Android NDK 29 or newer (found through `ANDROID_NDK_HOME`,
  otherwise the newest under `<sdk>/ndk`), Gradle 9 (`GOI_GRADLE`, `gradle` on
  `PATH`, or a cached `~/android-deps/gradle-*`), and a JDK (`JAVA_HOME`,
  otherwise `/opt/android-studio/jbr`).
- Supply the SDL3 Android package through `GOI_SDL3_AAR` or place its `*.aar` in
  `~/android-deps/sdl3-android`.
- Connect an `arm64-v8a` phone with USB debugging enabled, or use an `x86_64`
  emulator. The emulator needs patched `gogpu/wgpu` and `go-webgpu/goffi`
  modules once; run `scripts/android-x86_64-deps.sh` from the goi checkout and
  add the printed `replace` lines to the app's `go.mod` as described on
  [Run](/guide/run/#x86_64-emulators).
- `adb` is needed to install and launch the development build. The first phone
  build also compiles goi's ffmpeg from source and caches it in
  `~/android-deps/ffmpeg-android`; that step needs network and a few minutes.

### Release package (`goi pack --os android`)

`goi build --os android` does not write a standalone binary: Android apps are
packaged APKs/AABs. The release package uses the same Android SDK, NDK, Gradle,
JDK, SDL3 Android package and first-build ffmpeg step as above, and writes
`dist/android-arm64/<name>-<version>.apk` and `.aab`.

- Set `version` and `android.versionCode` in `goi.yaml`.
- Sign with `android.keystore` and `android.keyAlias` plus
  `GOI_ANDROID_KEYSTORE_PASSWORD` and `GOI_ANDROID_KEY_PASSWORD`, or pass
  `--debug-sign` for an installable debug-signed build.
- For an emulator or x86 Chromebook use `goi pack --os android --abi x86_64`;
  the output lands under `dist/android-x86_64/`.

See [Packaging an Android app](/guide/pack/#android) for signing, the generated
Gradle project and [goi.yaml](/guide/goi-yaml/#android) for the manifest options.

## iOS

iOS builds run only on macOS with Xcode. Unlike the desktop targets, the Go side
of an iOS app is a **cgo c-archive**: Go's iOS port requires Xcode's clang with
`CGO_ENABLED=1`, `GOOS=ios`, `GOARCH=arm64` and `-buildmode=c-archive`; do not
add `nofakecgo` to an iOS build.

### Xcode and toolchain

- Install Xcode and its command-line tools, select it with
  `sudo xcode-select --switch /Applications/Xcode.app/Contents/Developer`, and
  open Xcode once so it installs the iOS SDK components.
- Install the iOS platform and Simulator runtime
  (`xcodebuild -downloadPlatform iOS`) and at least one iOS Simulator device in
  Xcode's Devices and Simulators window.
- Install Xcode's Metal toolchain:
  `xcodebuild -downloadComponent MetalToolchain`. Building SDL3 for iOS fails
  with a clear message if it is missing.
- The first iOS build downloads the pinned SDL3 source archive once and builds
  `SDL3.framework` for the simulator or device SDK into goi's tool cache; later
  builds reuse it. This needs network and `xcodebuild`.
- The minimum deployment target is iOS 15.0 by default; a project can raise it
  with `ios.deploymentTarget`. `goi doctor` reports Xcode, the iOS SDKs, available
  simulators, cached `SDL3.framework` builds and signing identities.

### Development (`goi run -d ios`)

`goi run -d ios` builds the Go archive and generated `ios/` Xcode project, then
installs and hot-reloads the app in the iOS Simulator. It needs no physical
iPhone and no Apple Developer account: the Simulator bundle is ad-hoc signed,
which is what lets keychain access work without an entitlement error. By default
it picks a booted iPhone, then the newest available iPhone or iPad; choose
another Simulator with `--ios-device <name|udid>`.

### Build and package (`goi pack --os ios`)

`goi build --os ios` does not produce a standalone binary. `goi pack --os ios`
writes `dist/ios-arm64/<name>.app` for the Simulator; the Xcode project lives in
`ios/` next to `goi.yaml` and a generated project is never overwritten once it
exists. The `ios:` block in [goi.yaml](/guide/goi-yaml/#ios) supplies the bundle
identifier, version, orientations, URL scheme, permissions, background modes,
entitlements and APNs push setting; generated `Info.plist` and
`Goi.entitlements` files are updated while they keep goi's generated marker, and
hand-editing a file removes the marker so goi leaves it alone.

A physical-device run or device `.ipa` additionally needs an Apple Developer team
(`ios.team` in `goi.yaml` or Xcode automatic signing), a connected trusted
iPhone, and a provisioning profile. Without those, use the Simulator target.
Device-only features such as APNs push tokens, real camera and sensor hardware
require a physical iPhone; Simulator testing covers the UI/platform bridge and
local notifications.

See [Packaging for iOS](/guide/pack/#ios) for output details, and
[goi.yaml](/guide/goi-yaml/#ios) for every iOS setting.

## Checking the toolchain

Run `goi doctor` after installing the prerequisites. It reports:

- the Go toolchain, `CGO_ENABLED` state and the `goi`, `goipls` and `goifmt`
  binary versions,
- the SDL3 runtime library, Vulkan loader and ICDs, and optional tools such as
  `ffmpeg` and `git` on the host,
- the packagers (`appimagetool`, `makensis`, 7-Zip) and the Android and iOS
  toolchain rows when the host has them.

[`goi doctor`](/guide/cli/#check-the-setup) only reads the machine; it does not
install anything.
