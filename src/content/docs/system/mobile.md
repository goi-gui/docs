---
title: "Mobile"
sidebar:
  label: "Mobile"
---

Calls a phone makes that a desktop does not: a vibration under the finger, the
share sheet, the screen kept on, the app's own directory, whether there is a
network, and the links and shares the app was opened with. All are safe to call
anywhere; where the platform has nothing to do, they do nothing.

## Haptics

```go
ui.Haptic("light")   // 20 ms, a tick
ui.Haptic("medium")  // 30 ms, a tap that landed
ui.Haptic("heavy")   // 50 ms, a refusal or a long press
```

The framework asks SDL for the phone's vibrator, so the same call rumbles a game
controller on a desktop. A machine with neither does nothing. Call it from an
event handler, which runs on the UI goroutine:

```go
button := w.MustByID[*ui.Button]("delete")
button.OnClick(func(ui.ClickEvent) {
	ui.Haptic("heavy")
	remove()
})
```

Haptics are a normal permission, so the generated manifest always declares
`VIBRATE` and the phone never asks the user. The user can still turn vibration
off in the system settings, and the phone then ignores the call.

## Sharing

```go
if err := ui.Share("Look at this: https://example.com"); err != nil {
	log.Print(err) // a desktop has no share sheet
}
```

A phone opens its own chooser with the text, so the user picks the application
the way they do everywhere else. A desktop has no such sheet: `ui.Share` returns
`ui.ErrNoShare` there, and the app can fall back to the clipboard:

```go
if err := ui.Share(link); errors.Is(err, ui.ErrNoShare) {
	ui.SetClipboard(link)
}
```

The chooser belongs to the system and is fire-and-forget: there is no callback
that says which application the user picked, and the call returns before the
sheet is shown.
## Keeping the screen on

```go
ui.SetAwake(true)   // while a video, a recipe or a boarding pass is on screen
ui.SetAwake(false)  // the display may sleep again
```

A phone keeps its display awake while the request stands; a desktop turns its
screen saver off and back on. Ask for it when the content starts showing and let
go when it stops, also when the app goes home, or the phone stays awake behind
the lock screen:

```go
w.OnLifecycle(func(paused bool) {
	ui.SetAwake(!paused && playing)
})
```

## The app's own directory

```go
dir := ui.DataDir()
if dir == "" {
	log.Print("this platform has no app directory")
	return
}
path := filepath.Join(dir, "settings.json")
```

On a phone this is the app's files directory: no other app can read it, it needs
no permission, and it survives an update. On a desktop it is a directory named
after the executable inside the user's config directory. The directory exists
after the call, so a file can be written straight into it.

Do not use it for files the user should find in their own storage; a phone has
the document picker for those, and `ui.OpenFile` returns a copy of what was
picked.

## Online or not

```go
status := w.MustByID[*ui.Label]("status")
if !ui.Online() {
	status.Set("Offline")
}
```

A phone updates the answer four times a second, so an app can show its offline
banner and retry button from a tick, before a request fails. A network without
internet access, such as a captive portal before the login, counts as offline. A
desktop is assumed online, since the platform does not report it.

## Links and shared text

An app answers its own scheme, `auth://` for `id: com.example.auth` or whatever
`android.scheme` sets in `goi.yaml`, and appears in every app's share sheet for
plain text. Try both from a computer:

```sh
adb shell am start -a android.intent.action.VIEW -d "auth://hello"
adb shell am start -a android.intent.action.SEND -t text/plain \
    --es android.intent.extra.TEXT "shared from adb"
```

Go reads what arrived, once each:

```go
func Bind(w *ui.Window) error {
	read := func() {
		if url := ui.TakeOpenURL(); url != "" {
			// auth://hello
		}
		if text := ui.TakeSharedText(); text != "" {
			// shared from adb
		}
	}
	read()
	// A link that arrives while the app is open reuses it, so it is read when
	// the app comes back rather than at load.
	w.OnLifecycle(func(paused bool) {
		if !paused {
			read()
		}
	})
	return nil
}
```

Each value is returned once and then cleared. The system reuses the open app
instead of starting a second copy, which is why a link that arrives while the
app is in front lands on the same window.

## Home screen shortcuts and widgets

`goi.yaml` can add launcher shortcuts and a small home-screen widget without
editing the generated Android project. Shortcuts appear when the user
long-presses the app icon and open the app with a URL, so the same
`ui.TakeOpenURL` code that handles `auth://` links handles them:

```yaml
android:
  scheme: auth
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

Up to five shortcuts are accepted. Their `id` starts with a lowercase letter
and uses only lowercase letters, digits and `_`. `description` defaults to the
label, and `url` defaults to `<scheme>://shortcuts/<id>`. A tap starts or
returns to `MainActivity` with `ACTION_VIEW`, so a link that arrives while the
app is open is read the same way as any other incoming link.

`widget: true` declares a home-screen widget the user can place from the
launcher's widget picker. It shows `widgetLabel` (default the app name) over
`widgetText` (default `Tap to open`) on a rounded surface, and tapping it brings
the app to the front. It is deliberately a static launcher instead of a
live-updating widget: goi apps do not run a separate widget background process.
Run `goi run -d android` after changing these settings to regenerate the
shortcut XML, widget provider/layout and manifest entries; clearing them removes
the generated files on the next run.
