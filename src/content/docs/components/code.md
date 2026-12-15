---
title: "Code"
---

A syntax-highlighted code block.

[All components](/components/)

<p align="center">
  <strong>outlined</strong><br />
  <img src="/img/components/code-outlined-light.png" alt="Code outlined in light mode" style="max-width:45%; height:auto; margin:0 1%;" />
  <img src="/img/components/code-outlined-dark.png" alt="Code outlined in dark mode" style="max-width:45%; height:auto; margin:0 1%;" />
</p>

<p align="center">
  <strong>filled</strong><br />
  <img src="/img/components/code-filled-light.png" alt="Code filled in light mode" style="max-width:45%; height:auto; margin:0 1%;" />
  <img src="/img/components/code-filled-dark.png" alt="Code filled in dark mode" style="max-width:45%; height:auto; margin:0 1%;" />
</p>

## In a `.goi` file

```goi
Code {
	language: go
	text:     "fmt.Println(\"hello\")\nreturn nil"
}
```

## Properties

| Property | Type | Notes |
|---|---|---|
| `text` | string | the source; `\n` separates lines |
| `language` | string | any of the ~300 lexer names Chroma knows: `go`, `goi`, `js`, `python`, `sh`, `yaml`, `sql`, `rust`, `html`, `css`, `toml`, …; anything else reads as plain |
| `showCopy` | bool | draws a copy button in the top-right corner; `true` by default |
| `variant` | enum | `outlined` (default, draws a 1dp border) or `filled` (no border) |
| `editable` | bool | turns the block into a code editor; off by default |
| `lineNumbers` | bool | draws a numbered gutter beside the code; off by default |
| `highlightCurrentLine` | bool | tints the active line behind editable code while it is focused; off by default |
| `tabSize` | number | columns one tab expands to; `4` by default |
| `insertSpaces` | bool | Tab inserts `tabSize` spaces; `true` by default, `false` inserts a tab character |
| `wordWrap` | bool | wraps long lines in an editable Code block to its width; off by default |
| `fontSize` | number | code text size in points; `13` by default |

## Behaviour

Lines break only on `\n`, never at the box edge: a code block keeps its shape
and a line too long for the box is clipped. The height follows the line count,
so no `height` is needed. Tabs expand to `tabSize` spaces (four by default).

Highlighting colors keywords and function names with `primary`, strings and
attributes with `tertiary`, numbers and type names with `secondary`, and
comments with `onSurfaceVariant`, so the block follows the theme. The lexing is
[Chroma](https://github.com/alecthomas/chroma)'s, so every language it ships
works, including template syntax inside a string.

The text is selectable like prose: drag to select, double click for a word,
triple click for the line's paragraph, Ctrl+C to copy. The copy button in the
corner copies the whole block; it is drawn by default and `showCopy: false`
removes it.

Tabs are expanded to `tabSize` spaces, because a tab has no advance of its own
in the font. What you see is what is copied, so a selected snippet comes out
with spaces.

## From Go

```go
block := w.MustByID[*ui.Code]("snippet")
block.SetText(source)
block.Language.Set("python")
```

With `lineNumbers: true` a numbered gutter grows with the line count and the text
box shifts right to match, so pointer mapping stays aligned. With
`highlightCurrentLine: true` the focused editor paints a subtle tint on the
caret's line.

With `editable: true` the block takes focus, accepts multiline typing, selection
and IME input, and recomputes its highlighting as the text changes. Enter adds a
line with the current indentation (one extra level after `{`, `[`, `(` or `:`,
and splits a pair when between matching brackets), Tab inserts `tabSize` spaces
(or a tab character when `insertSpaces` is false; Shift+Tab still leaves the
field), and the caret keeps its line in view when
the box is shorter than the source. Typing `()`, `[]`, `{}`, `""`, `''` or
backticks inserts the closing partner and leaves the caret inside; typing over
an existing closer steps past it and Backspace removes an empty pair. While the
editor is focused the matching bracket around the caret is tinted. `Ctrl+Alt+Up`
and `Ctrl+Alt+Down` add carets on the line above or below at the same column,
and typing or deleting applies to every caret. `Alt+Shift+Up/Down` and
`Alt+Shift+Left/Right` build a rectangular column selection; typing replaces
the selected columns (or inserts at each row for a zero-width column) and
Escape or a click clears extra carets. `OnEdit` reports the new source on every
change. The copy button remains available.

Every element also accepts the [common properties](/guide/common-properties/).

`OnCaretChange(fn)` fires with the caret's byte offset whenever the caret moves
in an editable Code block: clicks, keyboard movement and edits.

With no selection, `Ctrl+C` copies the caret's whole line and `Ctrl+X` cuts
it, matching the usual code-editor behaviour. Editable Code blocks emit
`OnHover(CodeHoverEvent)` as the pointer moves across text; the event carries
the byte offset under the pointer, the window coordinates and `Inside`.

From Go, `win.CodeCaretPoint(code)` returns the caret's window
coordinates and line height so a popup or tooltip can be anchored below the
edited line rather than the whole window.
