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
controller on a desktop. Browser builds use `navigator.vibrate`; a browser with
no Vibration API ignores the call like a machine with no haptic device. Call it
from an event handler, which runs on the UI goroutine:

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
the way they do everywhere else. Browser builds use the Web Share API
(`navigator.share`) where the browser exposes it. A desktop has no such sheet:
`ui.Share` returns `ui.ErrNoShare` there, browser builds without Web Share do
too, and the app can fall back to the clipboard:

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
screen saver off and back on; a browser holds a Screen Wake Lock while the page
is visible and asks for it again when the tab returns. Ask for it when the
content starts showing and let go when it stops, also when the app goes home, or
the phone stays awake behind the lock screen:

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

## Motion sensors

`ui.OpenSensors` opens the device's accelerometer and gyroscope through SDL
plus the Android SensorManager extras, and returns `ui.ErrSensorsUnsupported` on
a machine with none (and in browser builds). Open it from `Bind` or `App.Post`,
and give it back with `Close` when the feature leaves. Accelerometer values are
in m/s², gyroscope in rad/s, magnetometer in µT, pressure in hPa, light in lux
and proximity in the device's reported units; vectors use X right, Y up, Z out
of the screen when upright.

```go
sensors, err := ui.OpenSensorsWithOptions(ui.SensorOptions{SampleRateHz: 30})
if err != nil {
	// errors.Is(err, ui.ErrSensorsUnsupported)
	return nil
}
// Limit SDL's update rate to save power; ReadBatch is one atomic snapshot.
sensors.SetSampleRate(30)
go func() {
	ticker := time.NewTicker(33 * time.Millisecond)
	defer ticker.Stop()
	for range ticker.C {
		app.Post(func() {
			m := sensors.ReadBatch()
			if m.HasAccelerometer {
				readout.Text.Set(fmt.Sprintf("%.2f %.2f %.2f",
					m.Accelerometer.X, m.Accelerometer.Y, m.Accelerometer.Z))
			}
		})
	}
}()
```

Values update as the event loop runs, so read them from an `App.Post` callback
after a ticker wakes the loop. Check the `Motion` `Has*` fields (and
`Sensors.HasGyroscope`/`HasMagnetometer`/`HasBarometer`/`HasLight`/
`HasProximity`/`HasOrientation`) before using a value; a device missing a sensor simply leaves
that flag false. For screen rotation, remap vectors and the orientation
quaternion with `ui.TransformMotion(m, 90)` (0/90/180/270 clockwise). Calibration
offsets are device-specific: subtract a measured bias from the accelerometer or
gyroscope vector before use and document the convention, because axes differ
between back/front cameras and landscape/portrait.

On Android the generated activity registers `TYPE_MAGNETIC_FIELD`,
`TYPE_ROTATION_VECTOR`, `TYPE_PRESSURE`, `TYPE_LIGHT` and `TYPE_PROXIMITY`
listeners only while an open `Sensors` handle wants them, and unregisters on
pause/close to save battery. On the emulator, `adb emu sensor set acceleration
1:2:9.8` and `adb emu sensor set gyroscope 0.1:0.2:0.3` feed test readings.

## Location

`ui.Locate` asks Android's `LocationManager` for one fresh fix and blocks until
it arrives or 30 seconds pass. Declare a location permission in `goi.yaml`, ask
for it at runtime, then call `Locate` from a goroutine so the UI keeps painting:

```yaml
android:
  permissions:
    - android.permission.ACCESS_FINE_LOCATION
```

Declaring `ACCESS_FINE_LOCATION` automatically adds `ACCESS_COARSE_LOCATION`,
and the generated dialog requests both together on Android 12+ so the user can
choose precise or approximate location.

```go
if !ui.RequestPermission("android.permission.ACCESS_FINE_LOCATION") {
	status.Text.Set("Location permission is off")
	return nil
}
go func() {
	loc, err := ui.LocateWithOptions(ui.LocationOptions{CoarseOnly: true})
	app.Post(func() {
		if err != nil {
			status.Text.Set(err.Error())
			return
		}
		status.Text.Set(fmt.Sprintf("%.4f, %.4f (±%.0f m)",
			loc.Latitude, loc.Longitude, loc.Accuracy))
	})
}()
```

`CoarseOnly` (or having only `ACCESS_COARSE_LOCATION` granted) skips GPS. If no
location provider is enabled, `Locate` returns `ui.ErrLocationDisabled`; call
`ui.OpenLocationSettings()` to open the system settings screen and show a
status message. `ui.LocationEnabled()` reflects the activity's poll of the
provider state. `Locate` itself does not show the permission dialog; it returns
`ui.ErrLocationDenied` when neither fine nor coarse location is granted. It
listens to enabled providers for a fresh fix and falls back to the best
last-known location after 15 seconds, returning `ui.ErrLocationTimeout` or
`ui.ErrLocationUnavailable` when there is none.

For continuous updates use `ui.WatchLocation` with a distance filter and
geofences:

```go
watcher := ui.WatchLocation(ui.LocationWatchOptions{
	Interval:       5 * time.Second,
	DistanceFilter: 25, // metres
	Geofences: []ui.Geofence{{ID: "home", Latitude: 41.0082, Longitude: 28.9784, Radius: 200}},
	OnLocation: func(loc ui.Location) { app.Post(func() { show(loc) }) },
	OnGeofence: func(ev ui.GeofenceEvent) {
		app.Post(func() { showMessage(ev.Geofence.ID, ev.Entering) })
	},
	OnError: func(err error) { app.Post(func() { showError(err) }) },
})
defer watcher.Stop()
loc, ok := watcher.Latest()
```

Callbacks run on the watcher goroutine; use `App.Post` for UI work.
`ui.DistanceMeters(a, b)` returns the great-circle distance between two fixes,
which is useful for checking the distance filter or showing how far a device
moved. On the desktop there is no built-in provider and `Locate`/`WatchLocation` report
`ui.ErrLocationUnsupported`, so apps can plug in an IP or platform provider and
show a clear message when none exists. Browser builds use
`navigator.geolocation`, requesting lower accuracy for `CoarseOnly`. On the
emulator, `adb emu geo fix -122.084 37.422` sets a test position.

## Camera

`ui.Cameras` lists the devices the platform exposes, and `ui.OpenCamera(index)`
opens one for 640×480 RGBA frames at 30 fps. Each `ui.CameraInfo` has `Index`,
`Name`, `Facing` (`back`, `front` or `unknown`), `Formats`, horizontal `FOV`
and `MinFocusMeters`; `Name` comes from SDL on desktop and falls back to
`Camera <id>` on Android, while `FOV` and `MinFocusMeters` come from Android
Camera2 metadata and are useful for finding wide/tele/macro lenses. The
[CameraView](/components/camera-view/) component handles the common preview
case, including open/close lifecycle, facing, mirror, fit, digital zoom,
permission states and backgrounding. Pass a camera from `ui.Cameras()` to
`CameraView.SetCamera(index)` to force a specific lens, or `SetCamera(-1)` to
return to `facing` selection. For a custom flow, `ui.CameraFormats(index)` lists
advertised modes and
`ui.OpenCameraWithOptions(index, ui.CameraOptions{Width: 1280, Height: 720, FPS: 30})`
opens a chosen mode. `TakePhoto` returns the latest frame, `LastFrame` returns
the cached one, `TakePhotoPNG`/`TakePhotoJPEG` encode directly to a writer,
`SavePhoto` writes PNG/JPEG by extension (or downloads the picture under the
path's base name in a browser), `Connected` checks a live device, and
`SetZoom`/`SetMirror` apply digital zoom and horizontal mirroring to frames read
from Go.

```go
cam, err := ui.OpenCameraWithOptions(0, ui.CameraOptions{Width: 1280, Height: 720, FPS: 30})
if err == nil {
	cam.SetMirror(true)
	cam.SetZoom(1.5)
	// ... in a ticker: frame, err := cam.Read(); app.Post(func() { preview.SetImage(frame) })
	_ = cam.SavePhoto("snapshot.jpg")
	cam.Close()
}
```

On Android, declare `camera` in [`goi.yaml`](/guide/goi-yaml/#android)'s
`android.permissions`; the generated activity shows the system permission dialog
when the stream opens, physical rear cameras are listed separately for lens
selection, and sensor rotation metadata keeps previews upright. Until the user answers or the camera warms up, `Read` returns
`ui.ErrCameraPending` or `ui.ErrCameraNoFrame`; if the user refuses, it returns
`ui.ErrCameraDenied`, and another app holding the camera returns
`ui.ErrCameraBusy`. A closed or removed device returns
`ui.ErrCameraDisconnected`. Desktop webcams need no permission. Browser builds
use `navigator.mediaDevices.getUserMedia` and the same API. A front camera is
not mirrored automatically; `Facing` reports `"front"`, `"back"` or
`"unknown"`, and call `SetMirror(true)` for selfie previews. Video recording
with audio is not included and is planned as a separate encoder/audio/muxing
feature.

## Background tasks

A goroutine keeps running while the app is alive, but Android may freeze or kill
a backgrounded app. `ui.StartBackground` keeps the process alive with a
foreground service and an ongoing notification while long work is running.
`ui.BackgroundSupported()` reports true on Android and false on desktop/browser,
where the same call tracks state and the goroutine already keeps running.

```go
task := ui.StartBackground("Syncing", "Starting")
task.SetProgress(0, false) // 0..100; (-1, true) is indeterminate
task.OnCancel(func() { cancelSync(); task.Stop() })
task.OnPause(func() { pauseSync() })
go func() {
	for pct := 0; pct <= 100; pct += 10 {
		time.Sleep(time.Second)
		task.Update("Syncing", fmt.Sprintf("%d%%", pct))
		task.SetProgress(float64(pct), false)
	}
	task.Stop()
}()
```

`Update` changes the notification title and body. `SetProgress` shows a
progress bar; `OnCancel` and `OnPause` receive notification action buttons on
the UI goroutine while the service stays alive. `SetSilent(true)` (or
`StartBackgroundWithOptions` with `BackgroundOptions{Silent: true}`) uses the
min-importance silent channel instead of the low-importance normal channel.
Each active task gets its own notification (id `1000+taskID`) with Pause and
Cancel actions; the service's ongoing foreground notification shows the most
recent task's title/body/progress. `Stop` removes the task's notification and,
when it was the last one, stops the service; calling `Stop` twice is safe. `ui.ClearBackgroundTasks()` stops every active
task and removes its callbacks on logout or shutdown. If
several tasks are active they are kept separate instead of merged into one
notification.

The generated manifest declares `FOREGROUND_SERVICE`,
`FOREGROUND_SERVICE_DATA_SYNC`, `FOREGROUND_SERVICE_MEDIA_PLAYBACK` and
`WAKE_LOCK`, so no extra permission is needed. Android 14+ requires the
data-sync service type permission (already declared) and may reject a
foreground-service start if the app is not visible; start tasks while the app is
in front. Android 15 limits data-sync foreground services to about 6 hours per
24 hours; long-running work should checkpoint frequently, handle `Stop`/cancel
cleanly, and prefer persistent jobs for work that must finish later. On Android
13+ the first task asks for `POST_NOTIFICATIONS`; denying it still runs the
service but hides notifications. The app lifecycle keeps the service state in
sync: backgrounding leaves active tasks running, returning foreground refreshes
the notifications, and closing the app clears tasks and stops the service.
Desktop and browser builds track the same state and callbacks; iOS/desktop
background execution limits are not emulated.

### Persistent job queue

For work that must survive process death, schedule a job with a registered
handler. The queue is stored as JSON in `ui.DataDir()/background_jobs.json`;
each job stores its definition, attempts, due time, result and error.

```go
ui.RegisterBackgroundJob("upload", func(ctx context.Context, job ui.BackgroundJob) (string, error) {
	return upload(ctx, job.Payload) // error retries with 2s,4s,8s... backoff
})
// The callback has type ui.BackgroundJobHandler; ui.SetBackgroundJobStorePath
// overrides the queue file for tests or a custom data root.
job, err := ui.ScheduleBackgroundJob(ui.BackgroundJob{
	Name: "upload", Payload: fileID, NotBefore: time.Now().Add(10*time.Second), MaxAttempts: 5,
})
ui.OnBackgroundJobResult(func(j ui.BackgroundJob) {
	app.Post(func() { status.Text.Set(j.Status + ": " + j.Result) })
})
// later: ui.CancelBackgroundJob(job.ID), ui.BackgroundJobs(), ui.BackgroundJobByID(id)
```

On startup `ui.RecoveredBackgroundJobs()` returns jobs that were interrupted
while running (status reset to `queued` and attempt counted) so the app can
report/resume them; the frame loop automatically resumes due jobs and arms
timers for delayed ones. On Android the generated activity schedules a
`JobScheduler` persisted job for each due time (and an `AlarmManager` fallback
is not needed); `GoiJobService` wakes the app so Go can run the due handler.
Android 10+ restricts background activity launches, so a wake while the app is
force-stopped may only resume when the app is next opened — the queue stays
persisted and resumes then. Retry backoff is exponential, results/errors are
persisted, and cancelling removes the scheduled wake-up. On desktop the same
queue and timers run while the process is alive and the queue resumes on startup;
in a browser `ui.DataDir()` is empty, so the queue and timers run in memory
while the page is open and do not survive a reload.

## Home screen shortcuts and widgets

`goi.yaml` can add static launcher shortcuts and a live home-screen widget
without editing the generated Android project. Static shortcuts appear when the
user long-presses the app icon and open the app with a URL, so the same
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
  widgetText: "{count} unread · {time}"
```

Up to five static shortcuts are accepted. Their `id` starts with a lowercase
letter and uses only lowercase letters, digits and `_`. `description` defaults to
the label, and `url` defaults to `<scheme>://shortcuts/<id>`. A tap starts or
returns to `MainActivity` with `ACTION_VIEW`, so a link that arrives while the
app is open is read the same way as any other incoming link.

### Dynamic shortcuts

Runtime shortcuts use Android's `ShortcutManager`:

```go
ui.SetDynamicShortcuts([]ui.DynamicShortcut{
	{ID: "inbox", ShortLabel: "Inbox", LongLabel: "Open inbox", URL: "auth://inbox"},
	{ID: "compose", ShortLabel: "Compose", Description: "New message", Icon: "ic_compose"},
})
ui.AddDynamicShortcut(ui.DynamicShortcut{ID: "search", ShortLabel: "Search", URL: "auth://search"})
ui.RemoveDynamicShortcuts("search")
ui.ClearDynamicShortcuts()
```

Up to the launcher's `getMaxShortcutCountPerActivity()` shortcuts are kept;
later entries are dropped by the system. `Icon` names an optional drawable or
mipmap resource; the app icon is used otherwise. Updating a label/icon for an
existing ID refreshes the shortcut, and regenerating the project recalculates
static shortcut resources. A tap delivers `(id, url)` on the UI goroutine to
`win.OnShortcutClick(func(id, url string){ ... })`; with no handler registered,
goi automatically calls `win.Router().OpenURL(url)`, so a shortcut deep-links
straight to the matching route instead of staying on the start screen. Any URL
with an absolute scheme works (`auth://inbox`, `https://...`).

### Live widget

`widget: true` declares a resizable home-screen widget. Its generated
`GoiWidgetProvider` renders from saved state with `RemoteViews`, applies a light
or dark rounded background, and expands dynamic tokens in text fields:
`{date}` (`YYYY-MM-DD`), `{time}` (`HH:MM`) and `{count}` (number of Refresh
taps). `updatePeriodMillis` refreshes the date/time about every 30 minutes even
when the app is not running, and the widget stores the last state in
SharedPreferences.

```go
ui.UpdateWidget(ui.WidgetUpdate{
	Label:         "Inbox",
	Text:          "3 unread · {time}",
	SecondaryText: "Last sync {date} · {count} refreshes",
	ActionLabel:   "Open inbox",
	ActionURL:     "auth://inbox",
	Dark:          false,
	AccentColor:   0x6750A4FF,
})
ui.ClearWidget()
```

The widget has multiple click targets: tapping the root opens the app, the
primary button opens `ActionURL` (or the app when empty), and Refresh increments
the counter and re-renders tokens. Long-pressing the widget and choosing
configure opens `GoiWidgetConfigActivity`, where title, text, button label/URL
and the dark theme can be edited and saved; the provider handles
`onAppWidgetOptionsChanged` so resized layouts re-render cleanly. On the
emulator the widget can be tested from the launcher widget picker or with
`adb shell cmd appwidget` commands; battery cost is bounded by the launcher's
30-minute update period and no background service is kept alive for the widget.

Run `goi run -d android` after changing these settings to regenerate shortcut
XML, widget provider/config activity/layouts/drawables and manifest entries;
clearing them removes the generated files on the next run. `UpdateWidget` and
dynamic shortcut requests are polled by the activity about five times a second
and delivered through generated JNI exports.
