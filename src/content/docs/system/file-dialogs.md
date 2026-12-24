---
title: "File dialogs"
---

goi wraps the platform's native file pickers. They return a path; reading or
writing the file stays in Go.

```go
path, err := ui.OpenFile(
	ui.DialogTitle("Open a design"),
	ui.DialogFilters(ui.FileFilter{
		Name:     "goi designs",
		Patterns: []string{"*.goi"},
	}),
)
if errors.Is(err, ui.ErrDialogCanceled) {
	return
}
if err != nil {
	log.Print(err)
	return
}
```

## Calls

| Call | Returns |
|---|---|
| `ui.OpenFile(opts...)` | one selected file path |
| `ui.OpenFiles(opts...)` | several selected file paths |
| `ui.SaveFile(opts...)` | the chosen path, after asking before overwrite |
| `ui.OpenFolder(opts...)` | one selected directory |
| `ui.SaveBytes(name, data)` | writes `data` wherever the user chooses; no path returned |

A dismissed dialog returns `ui.ErrDialogCanceled`, so test it with `errors.Is`
rather than comparing the error directly.

On a phone the system picks the file, so `OpenFile` and `OpenFiles` work and the
other two do not:

- **Android** shows the Storage Access Framework picker. The app never sees the
  document's own path, so the framework copies the chosen file into the app's
  cache and returns that path. It is the app's to read, and the system may clear
  it later; `DialogFilters` become the picker's MIME type. A save has the same
  problem in reverse: the system hands out a document URI, not a path. Use
  `ui.SaveBytes`, which asks the user where to put the file and writes the bytes
  there:

  ```go
  if err := ui.SaveBytes("backup.json", data); err != nil {
  	if !errors.Is(err, ui.ErrDialogCanceled) {
  		log.Print(err)
  	}
  }
  ```

  `SaveFile` (a path to write later) and `OpenFolder` (a tree URI, not a
  directory) keep reporting an error there.

On the **browser**, `SaveBytes(name, data)` downloads the data under `name`;
`OpenFile`, `OpenFiles`, `SaveFile` and `OpenFolder` need a local path and return
an error, and `ui.DialogsAvailable()` is `false`. Use the non-blocking
`app.PickFiles` below, or `app`'s drop-file events, to choose files.

The calls above block. `app.PickFiles` is the non-blocking form, used by the
browser and available on the desktop:

```go
app.PickFiles(func(files []string) {
	open(files)
}, ui.DialogFilters(ui.FileFilter{Name: "Data", Patterns: []string{"*.json"}}))
```

The callback runs on the UI goroutine and is not called when the picker is
dismissed; when it runs, the slice holds at least one file. A picked file gets a
`goi://picked/…` src, whose prefix is the constant `ui.PickPrefix`, so an
`Image`, a `Video` or a caption can take it directly. Files dropped onto the
canvas in a browser get the same kind of src. See
[Picking a file](/guide/browser/#picking-a-file).

## Options

| Option | Effect |
|---|---|
| `ui.DialogTitle(title)` | window title of the dialog |
| `ui.DialogDir(dir)` | directory the dialog opens in; also the save default |
| `ui.DialogFilename(name)` | name a save dialog starts with, or the file an open dialog selects |
| `ui.DialogFilters(...)` | limits the files the dialog shows |
| `ui.DialogContext(ctx)` | dismisses the dialog when `ctx` is done |

Each option is a `ui.DialogOption`; a helper that accepts a list can take
`opts ...ui.DialogOption` and pass it through.

`ui.FileFilter` takes a display name and one or more glob patterns:

```go
ui.DialogFilters(
	ui.FileFilter{Name: "Images", Patterns: []string{"*.png", "*.jpg", "*.svg"}},
	ui.FileFilter{Name: "All files", Patterns: []string{"*"}},
)
```

## Platform notes

`ui.DialogsAvailable()` reports whether the platform has what the dialogs need.
It is always true on Windows and macOS. On Linux the dialogs first use the
`org.freedesktop.portal.FileChooser` desktop portal over D-Bus (available on
GNOME, KDE, Xfce and other portal-based desktops). The dialog is passed the
focused window as its parent on Wayland (`wayland:<exported handle>`) and X11
(`x11:<window id>`), so portal backends that honour it keep the dialog attached
to the app window. If the portal is unavailable
they fall back to `zenity`, `matedialog`, `qarma`, `kdialog` or `yad` on `PATH`.
When neither is available the calls return an error that says so.

The call blocks until the dialog closes. From a UI handler that means the window
does not repaint while the dialog is open, which is the normal modal behaviour.
For work that must not hold the frame (a long import after the pick), use a
goroutine and post the result back:

```go
go func() {
	path, err := ui.OpenFile(ui.DialogFilters(ui.FileFilter{
		Name:     "Data",
		Patterns: []string{"*.json"},
	}))
	if err != nil {
		return // canceled or unavailable
	}
	app.Post(func() {
		w.Store("App").SetData("Path", path)
	})
}()
```

The dialog itself does not touch the node tree, so it is safe to call from any
goroutine; only the update goes through `App.Post`.

## A complete handler

```go
open := w.MustByID[*ui.Button]("open")
open.OnClick(func(ui.ClickEvent) {
	path, err := ui.OpenFile(ui.DialogTitle("Open"))
	if err != nil {
		return
	}
	data, err := os.ReadFile(path)
	if err != nil {
		ui.Notify("Could not open the file", err.Error())
		return
	}
	load(data)
})
```
