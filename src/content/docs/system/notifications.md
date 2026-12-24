---
title: "Notifications"
---

`ui.Notify` shows a desktop notification through the platform's own service.

```go
if err := ui.Notify("Build finished", "3 files written"); err != nil {
	log.Print(err)
}
```

The platform owns the toast, so the call returns without waiting for it to
disappear:

- **Linux** goes through D-Bus, falling back to `notify-send`.
- **macOS** uses the notification center.
- **Windows** uses the toast API.
- **Android** posts to the notification shade through a channel named after the
  app. Android 13 and newer ask for `POST_NOTIFICATIONS` the first time a note is
  queued; the note is posted as soon as the user allows it, and dropped if they
  refuse. A tap opens the app, since a design has no per-note action yet.
- **Browser** uses the Notification API, asking for permission when it is still
  undecided and posting through the service worker on mobile browsers that
  require it. A page must be in a secure context for notifications to be
  available.

`Notify` only takes a title and a body. It does not block, does not return a
handle, and does not touch the window tree, so it can be called from the UI
goroutine or from a background goroutine.

```go
app.Post(func() {
	if err := ui.Notify("Saved", "Your changes are on disk"); err != nil {
		log.Print(err)
	}
})
```

A notification is fire-and-forget: whether it is shown, and for how long, is the
desktop's decision. If the user must see the message inside the app, use a
[Snackbar](/components/snackbar/) instead.

## Scheduled notifications

`ui.NotifyAt` delivers a notification at a future time and returns an ID that
`ui.CancelNotification` can use before it fires:

```go
id, err := ui.NotifyAt("Stand up", "Stretch for a minute", time.Now().Add(45*time.Minute))
if err != nil {
	log.Print(err)
}
// Later, if the reminder is no longer wanted:
ui.CancelNotification(id)
```

On **Android**, `NotifyAt` arms an `AlarmManager` alarm that posts the note from a
`BroadcastReceiver`, so it still fires while the app is in the background or its
process was stopped. Without exact-alarm access the system may deliver the alarm
a little late; alarms do not survive a device reboot or force-stop. Android 13
and newer ask for `POST_NOTIFICATIONS` when the first schedule or note is
queued, and hold that request until the user answers. A cancel removes the alarm
and dismisses any notification with the same ID.

On **Linux, macOS, Windows and the browser**, the timer runs while the app is
alive; closing the app or the page cancels anything still pending. Cancelling an
unknown or already delivered ID is a no-op on every platform.
