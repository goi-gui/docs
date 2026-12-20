---
title: "CommandPalette"
---

A window-wide command launcher: a search field over a filtered list of
commands. It is an overlay, not a flow element, so it takes no room in the
layout it is written in.

[All components](/components/)

<div class="goi-demo" style="height: 408px">
  <iframe src="/wasm/components/index.html?component=commandpalette" title="CommandPalette live example" loading="lazy"></iframe>
</div>

## In a `.goi` file

```goi
CommandPalette {
	id:          palette
	placeholder: "Search commands…"

	Command {
		id:       settings
		label:    "Open settings"
		detail:   "Change preferences"
		icon:     settings
		shortcut: "Ctrl+,"
		keywords: "prefs"
		run:      func() { router.push("/settings") }
	}

	Command {
		label: "Go home"
		icon:  home
		run:   func() { router.reset("/") }
	}
}
```

Place it once anywhere in the window; the usual spot is a last child of the
root, next to the main `Column`.

### Commands in the design

A `CommandPalette` takes `Command` children as its rows. Each `Command` becomes
one palette item and leaves the tree; `id` is optional and is used for filtering
and for finding the command from Go, not for element lookups. The fields are:

| Property | Type | Notes |
|---|---|---|
| `label` | string | the row's main text, also matched by the search |
| `detail` | string | optional second line, matched by the search |
| `icon` | string | optional Material Symbols name shown before the label |
| `shortcut` | string | optional hint text painted on the row |
| `keywords` | string | extra search terms, matched with the label and detail |
| `run` | event | runs when the row is chosen or Enter is pressed |

`label`, `detail`, `icon`, `shortcut` and `keywords` accept expressions (`t(...)`,
store fields, setup values and conditionals); the palette follows them every
frame, so translated or store-driven labels update while it is open. `run` takes
a handler value: an inline `func() { ... }`, a store handler such as
`store.App.openSettings`, or a setup function. A command without `run` is still
listed and selectable, but choosing it does nothing.

Commands may be declared in the design, registered from Go, or both. The design
commands come first; `AddCommands` appends after them, and `SetCommands` replaces
the whole list, including the design commands.

## Properties

| Property | Type | Notes |
|---|---|---|
| `placeholder` | string | the search field's hint while the query is empty |
| `open` | bool | whether the palette covers the window; `false` by default |

## Behaviour

While open, the palette covers the window with a scrim and paints a panel near
the top, centred and at most 560dp wide. The panel holds a search field and up
to eight command rows, each with an optional icon, label, detail line and
shortcut hint. Typing narrows the rows with fuzzy, case-insensitive search:
every whitespace-separated word of the query must match as an ordered
subsequence of the command's label, detail, ID or keywords, and the closest
matches are listed first (consecutive letters and matches at word starts rank
higher, with registration order breaking ties). Up and Down move the highlighted
row, Enter runs it, and Escape, a press on the scrim or picking a row closes the
palette. The wheel scrolls the list when there are more matches than rows.

The palette is modal: while it is open, pointer presses belong to it and Tab
stays in its search field. A command's `Shortcut` is only the hint painted on
the row; bind the key itself with `Window.BindShortcut`.

## From Go

```go
palette := w.MustByID[*ui.CommandPalette]("palette")
palette.SetCommands(
	ui.Command{
		ID: "settings", Label: "Open settings", Detail: "Preferences",
		Icon: "settings", Shortcut: "Ctrl+,", Keywords: "prefs",
		Run: func() { router.Push("/settings") },
	},
	ui.Command{ID: "home", Label: "Go home", Icon: "home",
		Run: func() { router.Reset("/") }},
)
ui.MustByID[*ui.Button](w, "openPalette").OnClick(func(ui.ClickEvent) {
	palette.Toggle()
})
if err := w.BindShortcut("Mod+K", palette.Toggle); err != nil {
	return err
}
```

`Command` is `ID`, `Label`, `Detail`, `Icon`, `Shortcut`, `Keywords` and
`Run`. `SetCommands` replaces the list (including any `Command` children the
design declared), `AddCommands` appends after the design commands, and
`CommandCount`, `CommandAt`, `Filtered` and `ActiveCommand` expose it for
custom triggers and tests. `Open`, `Close`, `Toggle` and `IsOpen` drive the
palette; opening clears the query, returns the highlight to the first command
and focuses the search field. `open` is an ordinary property too, so a design
can start it open or bind it.

## Global shortcuts

`Window.BindShortcut(spec, fn)` registers a shortcut for the whole window that
fires whether or not a text field has focus, and consumes the key when it
matches. Write it in `Bind`; a hot reload runs `Bind` again and replaces the
previous table.

```go
w.BindShortcut("Mod+K", palette.Toggle)       // Ctrl+K, or Cmd+K on macOS
w.BindShortcut("Mod+Shift+P", palette.Toggle)
w.BindShortcut("Alt+Left", func() { router.Back() })
```

The spec is `+`-separated modifiers followed by one key. Modifiers are `Mod`
(or `Primary`, the platform's primary modifier), `Ctrl`, `Shift`, `Alt`, and
`Super` (also `Meta`, `Cmd`, `Command`). Keys are `A`–`Z`, `Enter`, `Escape`,
`Space`, `Tab`, `Backspace`, `Delete`, arrows, `Home` and `End`. A shortcut
needs at least one of `Mod`, `Ctrl`, `Alt` or `Super`, so plain and
Shift-only keys never steal typing from a field. Binding the same combination
again replaces its handler; a nil handler removes it. An unknown key or a
missing modifier returns an error.

Every element also accepts the [common properties](/guide/common-properties/).
