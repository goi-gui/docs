---
title: "Push notifications"
---

goi has three push paths:

- **Web Push in a built PWA** (`goi build --os js --arch wasm`): the generated
  service worker shows notifications and delivers click routes to the open app.
- **Android FCM**: configure `android.googleServices` in `goi.yaml`; the
  generated Android project adds Firebase Messaging and a messaging service that
  forwards tokens/messages to Go.
- **Desktop relay**: Windows WNS and macOS APNs are not wired yet; desktop apps
  can feed push messages from an SSE/WebSocket connection through
  `ui.DeliverPush` while the app is running.

## Web Push

A built goi web app is a PWA with a service worker, so it can receive Web Push
messages while the page is closed or in the background. The app server holds a
VAPID key pair and sends standard Web Push messages; the browser's push service
wakes goi's service worker, which shows the notification. Tapping the
notification focuses the open app (and routes the payload's `route` through the
Router) or launches it at the start URL with the route queued.

Web Push is available in the **built** PWA, not on the `goi serve` development
page, which has no service worker.

### Subscribing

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

`ui.PushUnsubscribe(func(err error) { ... })` cancels the browser subscription.
`ui.CurrentPushSubscription(func(sub string, err error) { ... })` reads the
active subscription without prompting; `sub` is `""` when there is none.

### Renewal and updates

Browsers can rotate a push endpoint. The generated service worker listens for
`pushsubscriptionchange`, resubscribes with the old options and posts the new
subscription to every open window. Go receives it through
`ui.OnPushSubscription`:

```go
ui.OnPushSubscription(func(subscription string) {
	// Replace the old subscription on your server.
	go updateServerPushSubscription(subscription)
})
```

`ui.PushUnsubscribe` removes the browser subscription; the app should also
delete that endpoint from its server record. The service worker is versioned
with the exported wasm/assets, so a rebuilt PWA replaces the old worker on the
next visit while existing subscriptions continue to work.

### Sending and click routes

From your server, send a Web Push message to the subscription with the VAPID
private key. The service worker accepts JSON payloads:

```json
{ "title": "Build finished", "body": "All checks passed", "tag": "build", "route": "/builds/42" }
```

`title` falls back to the app name, `body` may be plain text, `tag` replaces an
earlier notification with the same tag, and `route` (or `url`) is delivered on
click. On click the service worker focuses an open window and posts
`{type:"goi-push-click", route}`; Go calls your `ui.OnPushClick` handler or,
when none is registered, opens the route with `Window.Router()`. If no window is
open, the app launches with `?goi_push_route=...`, which Go reads once and
removes from the address bar. Only routes the app itself handles should be put
in the payload; external URLs are passed to `Router.OpenURL` as links.

Browsers decide whether push can wake a closed app and may throttle delivery;
on iOS, Web Push also requires the PWA to be installed on the home screen.
`goi serve` pages have no service worker, so test Web Push with a built export
served over HTTPS (or localhost).

## Android FCM

Add a Firebase `google-services.json` to the project and point `goi.yaml` at
it:

```yaml
android:
  push: fcm
  googleServices: google-services.json
```

`push: fcm` is optional when `googleServices` is set (and vice versa requires
`googleServices`). The generated Android project then:

- adds the `com.google.gms.google-services` Gradle plugin and
  `com.google.firebase:firebase-messaging`;
- copies `google-services.json` to `android/app/google-services.json`;
- generates `GoiFirebaseMessagingService.java`, which reports token changes,
  forwards incoming messages as JSON and posts a notification on channel
  `goi_push`;
- adds the messaging service and default channel/icon metadata to
  `AndroidManifest.xml`;
- asks for `POST_NOTIFICATIONS` on first launch (Android 13+) and syncs the
  current token on start.

Go reads the token and messages with:

```go
func Bind(w *ui.Window) error {
	ui.OnPushToken(func(token string) {
		// Send token to your server; ui.PushToken() also returns the latest one.
		go registerDeviceToken(token)
	})
	ui.OnPush(func(msg ui.PushMessage) {
		// msg.Title, msg.Body, msg.Route, msg.Data; called on the UI goroutine.
		status.Text.Set(msg.Title + ": " + msg.Body)
	})
	ui.OnPushClick(func(route string) {
		w.Router().OpenURL(route)
	})
	return nil
}
```

`ui.PushSupported()` is true on Android when FCM was generated into the project;
`ui.PushToken()` returns the latest token once FCM has delivered one. A typical
FCM payload is:

```json
{
  "notification": { "title": "Order shipped", "body": "Package 42 is on its way" },
  "data": { "route": "/orders/42" }
}
```

For data-only messages `title` and `body` are also read from `data`. Tapping
our posted notification starts or reuses `MainActivity` with the `goi_push_route`
extra, which Go routes to `OnPushClick` or `Router.OpenURL`. FCM notifications
shown automatically by the SDK while the app is in the background also carry
data extras (`route`/`url`), which the activity forwards the same way.

Removing `googleServices`/`push` and running goi again removes the generated
service, copied JSON and manifest block. The emulator in this environment has
no Google Play Services, so the project compiles and runs but cannot obtain a
real FCM token or receive a live message without a device or an emulator with
Play Services.

## Desktop relay and fallback

There is no standard system push provider on Linux, and Windows WNS / macOS APNs
require store/package identity, an APNs-enabled signed app and provider
credentials; goi does not wire those native providers yet. A desktop app can
instead keep a long-lived SSE or WebSocket connection in a goroutine and feed
messages into the same push callback path:

```go
go func() {
	resp, err := http.Get("https://example.com/push/stream?device=" + deviceID)
	if err != nil {
		return
	}
	defer resp.Body.Close()
	scanner := bufio.NewScanner(resp.Body)
	for scanner.Scan() {
		var msg ui.PushMessage
		if json.Unmarshal(scanner.Bytes(), &msg) == nil {
			ui.DeliverPush(msg)
		}
	}
}()

ui.OnPush(func(msg ui.PushMessage) {
	ui.Notify(msg.Title, msg.Body)
	if msg.Route != "" {
		w.Router().OpenURL(msg.Route)
	}
})
```

`ui.DeliverPush(msg)` and `ui.DeliverPushClick(route)` are safe from any
goroutine and wake the UI loop; `OnPush`/`OnPushClick` and the Router run on the
UI goroutine exactly as with FCM. The relay only receives while the app process
is running. Provider credentials, channel URIs, APNs tokens and push certificates
must be supplied by the app's own server or environment configuration and never
committed to the repository.