---
title: "Push notifications"
---

A built goi web app is a PWA with a service worker, so it can receive **Web
Push** messages while the page is closed or in the background. The app server
holds a VAPID key pair and sends standard Web Push messages; the browser's push
service wakes goi's service worker, which shows the notification. Tapping the
notification focuses the open app or launches it.

Web Push is available in the **built** PWA (`goi build --os js --arch wasm`),
not on the `goi serve` development page, which has no service worker. Desktop
and Android builds return `ui.ErrPushUnsupported`; FCM/APNs are not wired yet.

## Subscribing

Ask the user from a button or other gesture, so the browser allows its
notification permission prompt. Generate a VAPID key pair on your server, put the
public key in the app, and hand the resulting subscription JSON to your server:

```go
func Bind(w *ui.Window) error {
	enable := ui.MustByID[*ui.Button](w, "enablePush")
	status := ui.MustByID[*ui.Text](w, "pushStatus")
	enable.OnClick(func(ui.ClickEvent) {
		if !ui.PushSupported() {
			status.Text.Set("Push is not available in this build")
			return
		}
		ui.PushSubscribe(vapidPublicKey, func(subscription string, err error) {
			if errors.Is(err, ui.ErrPushPermission) {
				status.Text.Set("Notifications are off")
				return
			}
			if err != nil {
				status.Text.Set(err.Error())
				return
			}
			// POST subscription to your server; it contains endpoint,
			// expirationTime and keys.p256dh/keys.auth.
			status.Text.Set("Push enabled")
			go registerPush(subscription)
		})
	})
	return nil
}
```

The callback may run immediately on error or later after the browser answers;
it runs on the UI goroutine, so updating a property cell is safe. The
subscription is a JSON string with this shape:

```json
{
  "endpoint": "https://fcm.googleapis.com/fcm/send/...",
  "expirationTime": null,
  "keys": { "p256dh": "...", "auth": "..." }
}
```

`ui.PushUnsubscribe(func(err error) { ... })` cancels the browser subscription;
`PushSupported` reports whether the page has a secure context, service worker,
`PushManager` and `Notification`. An invalid or empty VAPID key fails before
anything is asked; the key must be a 65-byte uncompressed P-256 point encoded in
base64url, which is the form `web-push` libraries generate.

## Sending

From your server, send a Web Push message to the subscription with the VAPID
private key. The service worker accepts JSON payloads:

```json
{ "title": "Build finished", "body": "All checks passed", "tag": "build" }
```

`title` falls back to the app name, `body` may be plain text, and `tag` replaces
an earlier notification with the same tag. The notification uses the app icon as
its icon and badge. Tapping it closes the notification and focuses an open app
window (or opens the app at its start URL); in-app routing for notification
clicks is not wired yet. Browsers decide whether push can wake a closed app and
may throttle delivery; on iOS, Web Push also requires the PWA to be installed on
the home screen.