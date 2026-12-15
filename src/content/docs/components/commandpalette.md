---
title: "CommandPalette"
---

A window-wide command launcher: a search field over a filtered list of
commands. It is an overlay, not a flow element, so it takes no room in the
layout it is written in.

[All components](/components/)

<p align="center">
  <img src="/img/components/commandpalette-light.png" alt="CommandPalette in light mode" style="max-width:45%; height:auto; margin:0 1%;" />
  <img src="/img/components/commandpalette-dark.png" alt="CommandPalette in dark mode" style="max-width:45%; height:auto; margin:0 1%;" />
</p>

## In a `.goi` file

```goi
CommandPalette {
	id:          palette
	placeholder: "Search commands…"
}
```

Place it once anywhere in the window; the usual spot is a last child of the
root, next to the main `Column`.

## Properties

| Property | Type | Notes |
|---|---|---|
| `placeholder` | string | the search field's hint while the query is empty |
| `open` | bool | whether the palette covers the window; `false` by default |

## Behaviour

While open, the palette covers the window with a scrim and paints a panel near
the top, centred and at most 560dp wide. The panel holds a search field and up
to eight command rows, each with an optional icon, label, detail line and
shortcut hint. Typing narrows the rows; every whitespace-separated word of the
query must appear in the command's label, detail, ID or keywords,
case-insensitively. Up and Down move the highlighted row, Enter runs it, and
Escape, a press on the scrim or picking a row closes the palette. The wheel
scrolls the list when there are more matches than rows.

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
`Run`. `SetCommands` replaces the list, `AddCommands` appends, and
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
