---
title: "Installing the app"
sidebar:
  label: "goi install"
---

`goi install` builds the app and installs it for the current user. It never
asks for administrator rights and does not launch the app afterwards.

```sh
goi install              # install for the host OS
goi install -d android   # install a debug APK on the connected phone
goi install -d ios       # install on the iOS Simulator
```

## Destinations

| Host | What `goi install` writes |
| --- | --- |
| Linux | `~/.local/lib/<name>/` (binary, `libSDL3.so.0`, `SDL3-LICENSE.txt`), a `~/.local/bin/<name>` symlink, `~/.local/share/applications/<id>.desktop` and `~/.local/share/icons/hicolor/256x256/apps/<id>.png` |
| macOS | `~/Applications/<name>.app` |
| Windows | the per-user installer from `goi pack`, run silently below `%LOCALAPPDATA%` |

On Linux `XDG_DATA_HOME` replaces `~/.local/share` for the desktop entry and
icon. If `~/.local/bin` is not in `PATH`, the command prints a warning. The
next install replaces the previous files in place, so the desktop entry keeps
working across upgrades. Unlike `goi pack`, `goi install` on Linux does not need
`appimagetool`; it still downloads the pinned SDL3 runtime for the host
architecture.

## Phones

`goi install -d android` builds the same debug-signed APK that `goi run -d
android` uses, for the ABI of the connected phone, and installs it with `adb
install -r`. It needs the Android SDK, NDK, Gradle and SDL3 Android package
described in [Requirements](/guide/requirements/), but it does not launch or
watch the app.

`goi install -d ios` builds the Simulator app and installs it with `simctl`;
`--ios-device` picks a simulator by name or UDID. A physical iPhone is not
supported here: device builds need signing and stay with `goi pack --os ios`.

## Uninstalling

`goi uninstall` removes what `goi install` wrote. Run it from the project
directory, because `goi.yaml` names the app:

```sh
goi uninstall              # remove the host install
goi uninstall -d android   # uninstall the package from the connected phone
goi uninstall -d ios       # uninstall from the iOS Simulator
```

It is safe to run when the app is not installed: it reports that and exits
successfully. On Windows it runs the per-user uninstaller silently.
