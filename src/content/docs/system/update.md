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
with a prerelease/build suffix (`1.2.3`, `v1.2.3`, `1.2.3-rc.1`).
`update.CompareVersions(a, b)` exposes the same comparison for release tools,
and `update.CurrentExecutablePlatform()` returns the default `GOOS-GOARCH` key. `url` may be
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

## Signing and channels

Set `Updater.PublicKey` to an Ed25519 public key to require a signed manifest.
`Manifest.Signature` is the base64 Ed25519 signature over the canonical manifest
JSON with `Signature` omitted (`update.SignManifest` produces it):

```go
m := update.Manifest{Version: "1.2.0", Assets: assets}
if err := update.SignManifest(&m, ed25519PrivateKey); err != nil { return err }
json.NewEncoder(w).Encode(m) // served over HTTPS
```

```go
updater := &update.Updater{
	CurrentVersion: appVersion,
	ManifestURL:    "https://example.com/releases/latest.json",
	PublicKey:      ed25519PublicKey,
	Channel:        "stable", // or "beta"
}
```

`VerifyManifest` is exported for release tools; any missing/malformed signature
or hash mismatch returns `update.ErrSignature`. Manifests may add a `channels`
map (`"beta": {"version": ..., "assets": {...}}`); the top-level fields are the
stable entry unless `channels.stable` overrides them. Requesting a channel that
does not exist returns `update.ErrChannelUnavailable`.

## Rollback protection and health checks

`Check` already treats equal or older versions as `ErrNoUpdate`. In addition,
`Install` records the highest version ever installed in
`<executable>.goi-update.json` and refuses a version below it with
`update.ErrRollback` even if `CurrentVersion` was manually downgraded. Setting
`Updater.HealthCheck` runs it before installing and again after the swap; a
post-install failure automatically calls `Rollback()` and restores the previous
binary backup (`<executable>.goi-backup`). A rollback also returns the recorded
high-water version to the previous good version, so a failed release is not
recorded as healthy and can be installed again after a fix. An app can also
leave the pending update unconfirmed and call `PendingUpdate()`,
`ConfirmHealthy()` after its own startup checks, or `Rollback()` manually.
`ConfirmHealthy` updates the high-water version and removes the backup;
`HighWaterVersion()` returns the recorded highest version.
`DownloadDelta(ctx, rel)` stages and verifies the delta-patched binary without
installing it, for apps that want to install it later.

## Delta updates and periodic checks

A manifest can list `deltas` keyed by `fromVersion`:

```json
"deltas": [
  {"fromVersion": "1.1.0", "url": "/app-1.1.0-to-1.2.0.patch", "sha256": "…", "size": 4096}
]
```

When `Updater.DeltaApplier` is set, `Download` fetches the delta, verifies its
SHA-256, applies it to the current executable and verifies the resulting full
binary against the release asset's SHA-256. Any delta failure falls back to the
full download. With no applier the delta is skipped; the manifest still carries
the full asset for platforms without a delta.

`StartPeriodic(ctx, interval, onUpdate, onError)` checks immediately and then on
a ticker (default 6h) until the returned stop function is called; `ErrNoUpdate`
is not reported as an error. Keep the update UI non-modal: show `rel.Notes` and
a "Restart to update" action that runs `DownloadAndInstall` then `Restart`
(Linux/macOS) or quit (Windows), for example from `App.Post`.

## Platforms and limits

| Platform | Install behaviour |
|---|---|
| Linux / Unix | Atomic rename over the executable; call `Restart` and quit. Paths under `/usr/bin`, `/usr/lib`, `/snap` or `/nix/store` return `ErrManagedInstall` unless `SkipSystemCheck` is set; AppImage paths are allowed. RPM/DEB/Flatpak/Snap installs should update through the package manager or ship an AppImage/self-contained binary. |
| Windows | Helper `cmd` script swaps and starts the new binary after the app exits (cross-compiled; real Windows validation requires a Windows machine). |
| macOS | Plain executables work like Unix. `.app` bundles accept a zip asset containing one top-level `.app`; it is extracted safely (no path traversal), verified with `codesign --verify --deep --strict` when available, then swapped atomically. Release builds must be Developer ID signed and notarized (`codesign`/`xcrun notarytool`) before upload. |
| Android | `update.ErrUnsupported`; distribute through Play/enterprise MDM or an in-app store redirect. |
| Browser / WASI | `update.ErrUnsupported`; the PWA service worker caches a new build and shows an update prompt/reload flow. |

The updater verifies HTTPS/localhost transport, Ed25519 manifest signatures
when a public key is configured, SHA-256 asset/delta integrity, staged files
and optional health checks. Signing keys belong in the release CI, never in the
app. Staged rollouts are left to the manifest host (serve different manifests
per rollout bucket).
