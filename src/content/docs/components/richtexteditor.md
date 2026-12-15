---
title: "RichTextEditor"
---

A multiline editor whose text carries bold, italic, underline, strike-through
and inline-code runs. It is the editable sibling of [RichText](/components/richtext/):
text is one string, and styles are kept beside it so caret, selection, wrapping
and IME editing stay ordinary text-field behaviour.

[All components](/components/)

<p align="center">
  <img src="/img/components/richtexteditor-light.png" alt="RichTextEditor in light mode" style="max-width:45%; height:auto; margin:0 1%;" />
  <img src="/img/components/richtexteditor-dark.png" alt="RichTextEditor in dark mode" style="max-width:45%; height:auto; margin:0 1%;" />
</p>

## In a `.goi` file

```goi
RichTextEditor {
	id:          note
	text:        "A note with mixed styles"
	placeholder: "Write something…"
	width:       100%
	height:      160
}
```

## Properties

| Property | Type | Notes |
|---|---|---|
| `text` | string | the plain text, including `
` line breaks |
| `placeholder` | string | hint shown while the text is empty |
| `disabled` | bool | dims the editor and blocks input |
| `readOnly` | bool | allows selection and copy but blocks edits |
| `keyboardType` | enum | the on-screen keyboard the design asks for |
| `autoFocus` | bool | focuses the editor when it first appears |

## Formatting

Formatting applies to the current selection. In the editor, `Ctrl+B`, `Ctrl+I`
and `Ctrl+U` toggle bold, italic and underline. From Go the same actions are
methods, so a toolbar is a row of buttons:

```go
note := w.MustByID[*ui.RichTextEditor]("note")
w.MustByID[*ui.Button]("bold").OnClick(func(ui.ClickEvent) { note.ToggleBold() })
w.MustByID[*ui.Button]("italic").OnClick(func(ui.ClickEvent) { note.ToggleItalic() })
w.MustByID[*ui.Button]("underline").OnClick(func(ui.ClickEvent) { note.ToggleUnderline() })
```

`ToggleBold`, `ToggleItalic`, `ToggleUnderline`, `ToggleStrike` and `ToggleCode`
return false when nothing is selected or the editor is read-only/disabled. A
toggle sets the style when any selected run lacks it and clears it when every
selected run already has it.

## Reading and writing styled runs

`Spans()` returns the runs in order, coalescing adjacent runs with the same
style; joining their `Text` values gives the plain text. `SetSpans` replaces the
text and formatting from a run list, using the same `ui.Span` fields as
RichText (`Bold`, `Italic`, `Underline`, `Strike`, `Code`; colour and link fields
are ignored by the editor):

```go
note.SetSpans([]ui.Span{
	{Text: "A "},
	{Text: "bold", Bold: true},
	{Text: " start"},
})
note.OnEdit(func(text string) { draft = text })
```

Typing inherits the style of the run at the insertion point, and deleting or
replacing characters keeps the styles of what remains. `Text` remains the plain
source; `OnEdit` reports the new plain text, while `Spans()` gives the markup to
persist.

## From Go

```go
note := w.MustByID[*ui.RichTextEditor]("note")
note.Text.Set("Hello")
note.SetSpans([]ui.Span{{Text: "Hi", Bold: true}})
```

Every element also accepts the [common properties](/guide/common-properties/).
