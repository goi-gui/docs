---
title: "Auto-update"
---

Desktop apps can check a JSON release manifest, download the build for the
current platform, verify its SHA-256, and replace the running executable. The
updater lives in its own package so it does not touch the UI tree:

```go
import "github.com/goi-gui/goi/ui/update"
```

## Manifest

Host a JSON manifest over HTTPS with one asset per `GOOS-GOARCH` key:

```json
{
  "version": "1.2.0",
  "notes": "Faster startup and a fix for table sorting.",
  "published": "2026-12-15",
  "assets": {
    "linux-amd64": {
      "url": "https://example.com/releases/app-1.2.0-linux-amd64",
      "sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
      "size": 18234496
    },
    "windows-amd64": {
      "url": "https://example.com/releases/app-1.2.0-windows-amd64.exe",
      "sha256": "…",
      "size": 19000000
    }
  }
}
```

`version` must be a numeric dotted version, optionally prefixed with `v` and
with a prerelease/build suffix (`1.2.3`, `v1.2.3`, `1.2.3-rc.1`). `url` may be
absolute or relative to the manifest; it must be HTTPS, except that plain HTTP
is accepted for `localhost`, `127.0.0.1` and `[::1]` for local development and
tests. `size` is optional; when non-zero the downloaded byte count must match,
and `sha256` (64 hex characters) is always verified. Unknown fields are ignored
so manifests can grow.

## Checking and installing

```go
updater := &update.Updater{
	CurrentVersion: appVersion, // e.g. "1.1.0"
	ManifestURL:    "https://example.com/releases/latest.json",
}

go func() {
	ctx, cancel := context.WithTimeout(context.Background(), 2*time.Minute)
	defer cancel()
	rel, err := updater.Check(ctx)
	if errors.Is(err, update.ErrNoUpdate) {
		return
	}
	if err != nil {
		log.Print("update check: ", err)
		return
	}
	if err := updater.DownloadAndInstall(ctx, rel); err != nil {
		log.Print("update: ", err)
		return
	}
	// Linux: replace happened atomically; start the new binary and quit.
	if err := updater.Restart(); err != nil {
		log.Print("restart: ", err)
		return
	}
	app.Post(func() { app.Quit() })
}()
```

`Check` reads the manifest and returns the matching asset as a `*Release`, or
`update.ErrNoUpdate` when `CurrentVersion` is already at or past the manifest
version. A missing asset for the current `GOOS-GOARCH` is an error (set
`Updater.Platform` only to override that key deliberately).

`DownloadAndInstall` is `Download` followed by `Install`:

- **Download** streams the asset into a temporary file in the executable's
  directory, hashes it while writing, enforces `size` and `sha256`, marks it
  executable, and returns the staged path. Any failure removes the partial
  file. `Download` alone is useful if the app wants a progress UI first.
- **Install** verifies the staged file again against the release, then swaps
  it in. On Linux/Unix the staged file is atomically renamed over the
  executable; the running process keeps the old image until it exits, so call
  `Restart()` (which starts a new process with the same arguments) and then quit
  the app. On Windows the running `.exe` cannot be overwritten, so `Install`
  writes a small `cmd` helper that waits up to a minute for the process to
  exit, swaps the files, starts the new executable and deletes itself; quit the
  app after `Install` succeeds instead of calling `Restart`.
- **Restart** starts the current executable with `os.Args[1:]` and inherits
  stdin/stdout/stderr; it does not wait for it.

`ManifestURL`, `Platform`, `Executable` and `Client` are optional overrides on
`Updater`; tests can point `Executable` at a temporary file and `ManifestURL` at
an `httptest.Server`. Run network and file work off the UI goroutine and hand
results back with `app.Post`, as in the example.

## Platforms and limits

| Platform | Install behaviour |
|---|---|
| Linux / Unix | Atomic rename over the executable; call `Restart` and quit |
| Windows | Helper script swaps and starts the new binary after the app exits |
| macOS | Plain executables work like Unix; `.app/Contents/MacOS/…` bundles return `update.ErrUnsupported` |
| Android | `update.ErrUnsupported` |
| Browser / WASI | `update.ErrUnsupported` |

The updater verifies transport security and SHA-256 integrity; it does not sign
the manifest itself, so the manifest host's HTTPS certificate is part of your
trust boundary. There are no delta patches, rollback, staged rollout or
background check scheduler; the app decides when to call `Check` and how to
show progress or release notes (`rel.Notes`, `rel.Version`, `rel.Published`).
