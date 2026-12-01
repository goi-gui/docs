---
title: "goi run"
---

`goi run` builds and starts the project in the current directory with hot reload
on.

```sh
goi run
```

It reads [`goi.yaml`](/guide/goi-yaml/), then composes:

```text
go run -tags nofakecgo,<runFlags...> ./<entrypoint>
```

- `runFlags` is the tag list for a development run. It defaults to `[all]`.
  `auto` makes it follow the features the `.goi` files use and restart the run
  when that set changes; see [`auto`](/guide/goi-yaml/#auto). The resolved tags are
  printed at the start and on every restart.
- `entrypoint` is the package directory, `cmd` by default.
- `CGO_ENABLED=0` is set. `nofakecgo` is always added.
- The caller's environment is forwarded to `go`; `CGO_ENABLED` is the only
  value replaced.
- Output and exit status of the app are left alone.

A project without `<entrypoint>/main.go` or without a `goi.yaml` gets a hint from
the command.

## Development logs

`goi run` turns the framework's own logs on. It sets:

```text
GOI_DEBUG=TRUE
LOGGER_OUTPUT_FORMAT=logfmt
```

Only the framework's lines are affected. The app's own output, including its own
logger, is untouched. Routine messages are debug level, so a normal run prints startup and window
loading only because `GOI_DEBUG` is on:

```text
DBG ui: starting service=goi
DBG ui: window loaded file=ui/Main.goi service=goi took=98.2ms
```

Set `GOI_DEBUG` yourself to keep them quiet:

```sh
GOI_DEBUG=FALSE goi run
```

An explicit value wins, so `GOI_DEBUG=FALSE` and `GOI_DEBUG=0` both disable the
lines. `LOGGER_OUTPUT_FORMAT=logfmt` is sent by `goi run` regardless of the
environment, so a run always uses that format.

The same switch works on a built app. [`goi build`](/guide/build/) leaves the logs
off by default, and the operator can turn them on:

```sh
GOI_DEBUG=TRUE ./dist/linux-amd64/myapp
```

A built app does not get `LOGGER_OUTPUT_FORMAT=logfmt` from `goi build`; set it
if that format is wanted. A Windows build uses `-H windowsgui`, so it is a
GUI-subsystem executable with no console: `GOI_DEBUG` lines have nowhere to go
there. Build on another platform, or use a manual `go build` without that flag,
when the Windows logs themselves are what is being debugged.

`DEBUG_UI=TRUE` is a separate switch: it logs every input event except pointer
motion. It is useful when a click, a key or a focus change is not reaching the
element you expect, and it works without turning the rest of the framework's
debug lines on.

`ui.SetLogger` sends the framework's lines to a logger the app owns instead:

```go
ui.SetLogger(myLogger) // *logger.Logger from github.com/ksckaan1/logger
defer ui.SetLogger(nil) // back to the default, which follows GOI_DEBUG
```

The logger is the same module `goi run` configures with
`LOGGER_OUTPUT_FORMAT`; passing nil restores the default.

## Hot reload

Hot reload is automatic: `goi run` watches the `assets` directory, so editing a
`.goi` file rebuilds the tree, carries over the state the framework owns and runs
`Bind` again. Application state must therefore live outside `Bind`.

Values set with `Store.SetData` and handlers registered with `Store.SetHandler` are
carried into the new tree, so a page keeps its data and keeps responding while
you edit it. `Bind` still runs afterwards and may update or replace them. If an
edit changes a store declaration's type, the carried value no longer fits:
it is reset to its zero value and a warning says which variable it was.

No Go code is involved, and there is no switch to set. `goi build` copies the
design into the binary and skips the watcher, so development reloads and a
shipped app stay in one project without separate builds.

The browser build has its own path: [`goi serve`](/guide/browser/#development-server)
streams design and i18n edits into the open page with the same state carry-over,
and rebuilds the wasm for a Go change.
