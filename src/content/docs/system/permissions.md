---
title: "Permissions"
---

A phone grants some permissions when the app is installed and asks the user for
the rest. The manifest declares them; `ui.RequestPermission` shows the dialog.

```go
if !ui.RequestPermission("camera") {
	snackbar("The camera is off; the scan stays disabled")
	return
}
openScanner()
```

The name is what [`goi.yaml`](/guide/goi-yaml/#android) writes: a short name such
as `camera`, or the full `android.permission.CAMERA`. Asking for one the manifest
does not declare returns `false` without a dialog, so declare it first:

```yaml
android:
  permissions: [camera, microphone]
```

A desktop has no runtime permissions, so `RequestPermission` answers `true`
there and the same code path works on both.

## Blocking

The call blocks while the system dialog is up: the frame that called it finishes
after the user answers, and the UI stops repainting until then. That is what the
desktop [file dialogs](/system/file-dialogs/) do too, and it keeps an event
handler readable. Do not call it from a background goroutine that holds a lock
an event handler needs.

Two permissions are always declared by the generated manifest, so no design has
to ask: `INTERNET` (a design may load an image or a map) and `VIBRATE`
([haptics](/system/mobile/)). Notifications add `POST_NOTIFICATIONS` and ask for
it on the first `ui.Notify`.