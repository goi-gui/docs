---
title: "Text"
---

One run of text at a Material 3 type-scale role.

[All components](/components/)

<p align="center">
  <img src="/img/components/text-light.png" alt="Text in light mode" style="max-width:45%; height:auto; margin:0 1%;" />
  <img src="/img/components/text-dark.png" alt="Text in dark mode" style="max-width:45%; height:auto; margin:0 1%;" />
</p>

## In a `.goi` file

```goi
Text {
	text:  "Body copy"
	role:  "bodyMedium"
	wrap:  true
	width: 320
}

Text {
	text:   "Headline"
	role:   "displaySmall"
	shadow: 0 2 6 theme.onSurfaceVariant
}

Text {
	text:            "Underlined link"
	fontStyle:       italic
	decoration:      underline
	decorationStyle: wavy
	decorationColor: theme.primary
}
```

## Alignment and right-to-left

An Arabic or Hebrew paragraph shapes and joins correctly, and its runs keep the
right order. With no `align` written, a paragraph sits on its own starting edge:
right for a right-to-left paragraph, left for a Latin one. A written `start` or
`end` follows the window's [`direction`](/components/window/#right-to-left), so
the same design can be laid out either way. `center` is always the middle.

The embedded fonts cover Latin, Greek, Cyrillic and emoji; an Arabic or Hebrew
app registers a font with `Window.RegisterFont`, and the text then shapes with
that face.

## Emoji

Emoji draw in colour, at the size of the text around them. Noto Color Emoji is
embedded, the same font Android uses, so every emoji renders offline with no
system font, no fallback chain and no network: a smiley, a skin tone, a flag or a
family sequence all keep their shape and stay on the line.

```goi
Text {
	text: "Deployed 🚀 in 2 minutes 🎉"
}

Text {
	text: "Family 👨‍👩‍👧‍👦 · flag 🇯🇵 · thumb 👍🏽"
}
```

A rune Roboto has no glyph for is shaped with the emoji face, which is why a line
mixing text and emoji still measures as one run: wrapping, alignment and caret
positions stay right. Emoji glyphs draw from the image atlas, so a page full of
them costs a few small bitmaps rather than a second draw call.

The font adds about 11 MB to a binary. A build that does not want it can delete
`internal/text/fonts/noto-color-emoji.ttf`; the text face's monochrome glyphs
still cover the older emoji.

## Properties

| Property | Type | Notes |
|---|---|---|
| `text` | string | current value |
| `fontSize` | number | overrides the role's size |
| `weight` | number | overrides the role's weight; 100–900 |
| `fontWeight` | number or keyword | CSS spelling of `weight`: `normal`, `bold`, `bolder`, `lighter`, or a number; shares the same cell |
| `fontStyle` | enum | `normal`, `italic`; italic is synthesized, since Roboto italic is not embedded |
| `color` | color | text colour: a theme role, a hex literal or a CSS colour |
| `align` | enum | `start`, `center`, `end`; text alignment inside the box |
| `wrap` | bool | wrap at the node width; in a column the run takes the column's content width, so the card around it always reserves every line |
| `truncate` | bool | one line, ended with `…` when it does not fit the box; like CSS `text-overflow: ellipsis` |
| `maxLines` | number | wrap and stop after this many lines, ending the last with `…`; 0 (default) is no clamp |
| `role` | enum | M3 type-scale role: `displayLarge` … `labelSmall` |
| `decoration` | keywords | any of `underline`, `overline`, `line-through`, combined with spaces; `none` clears |
| `decorationStyle` | enum | `solid`, `wavy`, `dotted`, `double`, `dashed` |
| `decorationThickness` | number | stroke width in dp; the default follows the font size |
| `decorationColor` | color | stroke colour; defaults to the text colour |
| `selectable` | bool | pointer selection and Ctrl+C |
| `link` | string | makes the text a link: drawn in `primary` and underlined, and a click opens it — see [Links](/components/richtext/#links) |
| `shadow` | shadow | text-shadow form: an offset copy of the glyphs per layer |
| `fontFamily` | string | a family the app registered with `LoadFont`, `LoadFontFamily` or `LoadVariableFont`; inherited, see [Fonts](/guide/fonts/) |

`truncate` needs a box narrower than the run, so give it a `width` or a
`maxWidth`. `maxLines` wraps on its own, without `wrap`:

```goi
Text {
	text: "A title that is too long for one line"
	width: 180
	truncate: true
}

Text {
	text: "A paragraph that may run long, clamped to two lines"
	width: 240
	maxLines: 2
}
```

`padding` works on a `Text`: it is part of the box the design gives the run, so
the glyphs wrap and align inside it and an automatic box grows by the padding.
The line height of the wrapped run is unchanged, which keeps a card's height and
the glyphs it paints in agreement.

## From Go

```go
label := w.MustByID[*ui.Text]("counter")
label.Text.Set(strconv.Itoa(n))
label.Role.Set("headlineMedium")

// Selectable body copy.
body := w.MustByID[*ui.Text]("notes")
body.Selectable.Set(true)
```

`weight` and `fontWeight` are the same property under two names: `fontWeight`
adds the CSS keywords, and the last one written wins. `bolder` and `lighter`
step from the role's own weight to the next weight the embedded font actually
has, so they never land on a face the shaper lacks.

A decoration borrows CSS `text-decoration`: the strokes combine, and one style
applies to all of them.

On `Text`, `shadow` shadows the glyphs rather than the box, borrowing CSS
`text-shadow`, so `shadow: -1 0 #000000, 0 1 #000000, 1 0 #000000, 0 -1 #000000`
outlines the letters. See [Shadows](/guide/shadows/).

## A custom font

Roboto is embedded; anything else is a file in the `assets` directory, named in
the design:

```go
if err := app.LoadFont("Inter", "fonts/Inter.ttf"); err != nil {
	return err
}
```

```goi
Text {
	text:       "Example"
	fontFamily: "Inter"
}
```

Set it on the `Window` instead and every element inherits it. Measurement, wrapping
and drawing all use the same face, so a wide custom font changes layout as it
should, and an unknown name falls back to Roboto. [Fonts](/guide/fonts/) has
the details.

Every element also accepts the [common properties](/guide/common-properties/).
