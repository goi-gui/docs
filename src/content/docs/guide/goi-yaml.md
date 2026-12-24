---
title: "goi.yaml"
---

`goi.yaml` is the project file `goi init` writes and every command reads. It
names the app, chooses the design directory and the entrypoint package, and sets
the tags for a run and a build.

```yaml
# Application name and id, used by goi build and packaging.
name: myapp
id: com.example.myapp
# Icon for goi pack; without it the usual asset names are tried.
# icon: assets/icon.png
# Release version: the Android versionName and the phone package name.
# version: 1.0.0

# Build tags passed to goi run. nofakecgo and CGO_ENABLED=0 are always
# used; all turns on every optional feature.
runFlags: [all]

# Build tags passed to goi build.
buildFlags: [all]

# Where LoadWindow finds the design files and their assets.
assets: assets

# Directory goi run and goi build execute.
entrypoint: cmd
```

Every key is optional except `name` when `goi build` is used. The generated file
writes them all so the layout is visible.

## `name`

The executable name [`goi build`](/guide/build/) writes. It must be a file name, not a
path; a Windows target gets `.exe` appended by the command.

## `id`

The application's reverse-DNS identity, such as `com.example.myapp`. It is a
stable identity for platform integration; the build commands do not derive
paths from it. [`goi pack`](/guide/pack/) needs it: it names the AppImage's
desktop entry and icon, the macOS and iOS bundle identifiers, the Android
application id and the Windows uninstall key.

## `icon`

The PNG every [`goi pack`](/guide/pack/) package uses as its icon, relative to
`goi.yaml`. [`goi init`](/guide/init/) writes `icon: assets/icon.png` and that
PNG, so a new project packs without any setup. Each target converts it: a PNG
for the AppImage, an `.icns` for the macOS `.app`, an `.ico` for the Windows
installer and a 1024×1024 AppIcon asset for iOS. Without the key, the command
tries `assets/icon.png`,
`assets/images/icon.png` and `assets/images/<name>.png` in that order. `goi
build` and `goi run` do not read it.

## `runFlags`

The build tags for [`goi run`](/guide/run/). It defaults to `[all]` when the key is
missing, and `[]` keeps the core build:

```yaml
runFlags: [emoji, svg, net]
runFlags: []
```

## `buildFlags`

The build tags for [`goi build`](/guide/build/). It defaults to `[all]` when the key
is missing. It is separate from `runFlags`, so a development run can enable a
feature that a release build leaves out, or the other way round:

```yaml
runFlags: [all]
buildFlags: [emoji, svg, net]
```

`buildFlags` is not read by `goi run`; `runFlags` is not read by `goi build`.
Desktop and browser runs/builds always add `nofakecgo` and set `CGO_ENABLED=0`;
`goi run` and `goi serve` also add the internal `goi_dev` tag for
development-only features such as the inspector shortcut, which `goi build` and
`goi pack` omit. iOS builds use Go's cgo iOS port with Xcode and are the
exception (see [Requirements](/guide/requirements/#ios)).

The values are the optional feature tags:

| Tag | Adds |
| --- | --- |
| `emoji` | Noto Color Emoji for every emoji offline |
| `mermaid` | the Mermaid renderer |
| `code` | syntax highlighting in `Code` |
| `net` | remote `Image`, `SVG` and map tiles |
| `svg` | `SVG` elements |
| `markdown` | `Markdown` documents |
| `terminal` | the Maple Mono NF CN face for a terminal |
| `setup` | page-scoped Go helpers and their development interpreter; release builds compile supported setup natively |
| `all` | every one of the above |

A tag can also be a space- or comma-separated group inside one entry
(`"emoji svg"`), which is useful when a flag list comes from a script.

### `auto`

`auto` scans every `.goi` file under `assets` and adds the feature tags the
design actually uses, including `setup` when a file declares a setup block. It
only manages the feature tags below, so flags of your own stay where they are:

```yaml
runFlags: [auto, abc, myflag]
buildFlags: [auto, abc, myflag]
```

| Found in a design | Tag |
|---|---|
| `SVG` | `svg` |
| `Mermaid` | `mermaid` |
| `Markdown` | `markdown` |
| `Code` | `code` |
| `Terminal` | `terminal` |
| always (remote URLs can come from Go data) | `net` |
| an emoji in any `.goi` string | `emoji` |

`auto` also drops a stale managed tag when the design stops using it. File
dialogs and `Notify` no longer have a tag: they are part of every desktop build.
A tag you write yourself that is not one of the managed features (`abc`,
`myflag`, `nohotreload`, …) is always kept. An old `dialog` entry is ignored.

`all` wins over `auto`: it already turns every feature on, so the design is not
scanned and the custom tags are kept.

With `auto`, `goi build` scans before it builds. `goi run` keeps scanning while
it runs: when a saved `.goi` changes which features are needed, it stops `go run`
and starts it again with the new tags. The first run and every restart print
the resolved tags, with `all` expanded:

```text
goi: run tags: mermaid, abc, myflag
```

Without `auto`, the flags are used as written and the same line prints them.

## `assets`

The one directory holding the designs and their assets, relative to `goi.yaml`.
It defaults to `assets`. The `.goi` files live in its `ui/` subdirectory, while
`goi://` assets can sit anywhere under it:

```text
assets/
├── ui/
│   └── Main.goi
└── images/
    └── cover.png
```

The entry file is not configuration: the program names it, and it is resolved
inside `assets`:

```go
win, err := app.LoadWindow("ui/Main.goi")
```

Without a `goi.yaml`, such as a single-file program, the entry is resolved from
the working directory instead. The container is automatic: `goi run` reads the
`assets` directory, and `goi build` declares a `go:embed` for it and reads the
embedded copy. No Go call chooses between them.

Asset paths that start with `goi://` resolve against the `assets` directory, so
`goi://images/cover.png` is `assets/images/cover.png`. Imports use the same
scheme: `import "goi://shared/Other.goi"` names a fragment from every file, while
a plain path stays relative to the importing file. Plain image paths resolve
against the process's working directory, which is also where `goi run` starts
the app. The editor's auto import searches this directory, and its path
completion offers container paths from it. See [Assets](/guide/assets/) for the
path forms and the files a picker returns.

## `android`

What the generated phone project asks the system for, and how
[`goi pack --os android`](/guide/pack/#android) signs the package.

```yaml
android:
  permissions:
    - internet
    - camera
    - android.permission.READ_CONTACTS
  versionCode: 7
  keystore: release.jks
  keyAlias: app
  orientation: portrait
  scheme: auth
  push: fcm
  googleServices: google-services.json
  shortcuts:
    - id: inbox
      label: Inbox
      description: Open unread mail
      url: auth://inbox
    - id: compose
      label: Compose
  widget: true
  widgetLabel: Mail
  widgetText: 3 unread
```

- `permissions` are written into the generated `AndroidManifest.xml` once each,
  in the order given. A bare name is what a person writes and becomes
  `android.permission.<NAME>`; a dotted name is used as it stands, which is what
  a permission outside `android.permission` needs.
- `android.versionCode` is the integer Android and the Play Store compare; it has
  to grow with every upload. Without one a release carries 1 and `goi pack` says
  so.
- `android.keystore` and `android.keyAlias` are the release signing identity for
  `goi pack --os android`. The passwords come from
  `GOI_ANDROID_KEYSTORE_PASSWORD` and `GOI_ANDROID_KEY_PASSWORD`, so they stay out
  of the file.
- `android.orientation` pins the activity: `portrait`, `landscape`, `sensor`,
  `sensorPortrait`, `fullSensor` and the other `android:screenOrientation`
  values. Without it the app follows the phone's rotation setting, and a design
  written for a phone should usually say `portrait`.
- `android.scheme` is the URL scheme the app answers links on (`auth://...`).
  Without one the last part of the app id is used, so `id: com.example.auth`
  answers `auth://`. The activity also becomes a share target for plain text,
  and Go reads both with `ui.TakeOpenURL` and `ui.TakeSharedText`; see
  [Mobile](/system/mobile/#links-and-shared-text).
- `android.shortcuts` adds up to five static launcher shortcuts (long-press the
  app icon). Each needs a resource-safe `id` (lowercase letters, digits and
  `_`, starting with a letter) and a `label`; `description` defaults to the
  label and `url` defaults to `<scheme>://shortcuts/<id>`. The shortcut opens
  the app with `ACTION_VIEW` and that URL; read it with `ui.TakeOpenURL` in
  `Bind` and after the app returns from the background. See
  [Mobile](/system/mobile/#home-screen-shortcuts-and-widgets).
- `android.push: fcm` together with `android.googleServices` enables Firebase
  Cloud Messaging: the generated project applies the Google Services Gradle
  plugin, adds `firebase-messaging`, copies the JSON, generates
  `GoiFirebaseMessagingService.java` and asks for notification permission on
  first launch. Go reads tokens/messages with `ui.OnPushToken`, `ui.OnPush` and
  `ui.OnPushClick`; see [Push notifications](/system/push/#android-fcm).
  Removing both settings removes the generated FCM files and manifest block.
- `android.widget: true` adds a resizable home-screen widget with a title
  (`widgetLabel`), text (`widgetText`, default `Tap to open`, supporting
  `{date}`, `{time}` and `{count}` tokens), an action button and a Refresh
  button. `ui.UpdateWidget`/`ui.ClearWidget` push live content through
  RemoteViews; the widget refreshes time tokens about every 30 minutes, has a
  dark/light theme and a configuration screen, and works without a background
  service. Turning the setting off removes generated widget files and manifest
  entries on the next run. Runtime shortcuts can also be managed with
  `ui.SetDynamicShortcuts`/`AddDynamicShortcut`/`RemoveDynamicShortcuts`; see
  [Mobile](/system/mobile/#home-screen-shortcuts-and-widgets).
- `INTERNET` is always declared: a design may load images, a map or a video
  without saying so, and a missing permission there fails deep inside the
  framework instead of at the manifest.
- A permission the platform grants at runtime still has to be requested: the
  entry declares it, the app asks for it when it needs it.

An app that adds a `permission` later gets it on the next run; the generator
adds what is missing and leaves the rest of the manifest alone.

## `ios`

What the generated `ios/` Xcode project asks the system for, and how
[`goi pack --os ios`](/guide/pack/#ios) builds and signs the app.

```yaml
ios:
  deploymentTarget: "15.0"
  team: ABCDE12345
  orientation: portrait
  scheme: auth
  permissions:
    - camera
    - microphone
    - photos
    - location
    - notifications
  backgroundModes: [audio, fetch, remote-notification]
  push: true
  associatedDomains:
    - webcredentials:example.com
  keychainGroups:
    - com.example.auth
  bundleVersion: 1
  entitlements:
    com.apple.developer.icloud-services: [CloudDocuments]
```

- `ios.deploymentTarget` is the minimum iOS version; it defaults to `15.0`.
- `ios.team` is the Apple Developer team ID used by Xcode automatic signing for
  device builds. Leave it empty to let Xcode pick a personal team, or set it for
  a device `.ipa`.
- `ios.orientation` pins the supported orientations: `portrait`, `landscape`,
  `portraitUpsideDown` or `all`. Empty allows portrait and both landscape
  orientations on iPhone and iPad.
- `ios.scheme` is the URL scheme the app answers links on, without `://`. Empty
  uses the last part of the app id, so `id: com.example.auth` answers `auth://`.
- `ios.permissions` writes Info.plist usage descriptions. A short name —
  `camera`, `microphone`, `photos`, `photosAdd`, `location`, `locationAlways`,
  `contacts`, `calendar`, `reminders`, `motion`, `bluetooth`, `faceId`,
  `tracking`, `siri`, `speech` or `notifications` — gets goi's default
  explanation; write `{name: ..., text: "..."}` to supply your own text, or use
  a full Info.plist `NS...UsageDescription` key.
- `ios.backgroundModes` accepts `audio`, `location`, `fetch`, `processing`,
  `remote-notification`, `bluetooth-central`, `bluetooth-peripheral`,
  `external-accessory` and `newsstand-content`.
- `ios.push: true` enables APNs registration and adds the `aps-environment`
  entitlement. Push tokens require a physical iPhone; the Simulator cannot
  receive one.
- `ios.associatedDomains` adds universal-link/web-credential domains,
  `ios.keychainGroups` adds keychain access group suffixes, and
  `ios.entitlements` adds raw keys to `Goi.entitlements`.
- `ios.bundleVersion` is `CFBundleVersion`; zero uses `1`.

The generated `Info.plist` and `Goi.entitlements` are updated while they keep
goi's generated marker; removing the marker makes them hand-edited and goi
leaves them alone. See [Requirements](/guide/requirements/#ios) for Xcode and
Simulator setup.

## `entrypoint`

The Go package directory [`goi run`](/guide/run/) and [`goi build`](/guide/build/)
execute. It defaults to `cmd`. Changing it to `app` moves the package, and the
commands follow; `<entrypoint>/main.go` is the file they look for.
