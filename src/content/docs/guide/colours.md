---
title: "Colours"
---

Every colour a `.goi` file writes follows CSS. That is deliberate: CSS colours
are the thing a designer and a browser both already know, so a design tool's
palette, a stylesheet and a goi file agree on paper.

A colour goes anywhere the schema says `color`: `Text.color`,
`Rectangle.background`, `borderColor`, `decorationColor`, `scrollbarColor`, a
shadow's colour, and so on.

[All components](/components/)

## The five ways to name a colour

| Form | Example | Follows the theme? |
|---|---|---|
| A theme role | `theme.primary` | yes |
| A CSS name | `white`, `tomato`, `rebeccapurple` | no, it is a literal |
| A CSS function | `"rgb(42, 123, 155)"`, `"hsl(200 40% 50%)"` | no |
| A hex literal | `#3b82f6`, `#38f`, `#3b82f680` | no |
| An app colour | `customColor.brand` | as the app defines it |

The first is the one to reach for in a design: it is the only form that follows
the light/dark scheme, so one design serves both. The rest are literals, which
is what a deliberate accent or a screenshot colour wants.

```goi
Column {
	Text {
		text:  "themed"
		color: theme.primary
	}

	Text {
		text:  "themed"
		color: theme.onSurfaceVariant
	}

	Text {
		text:  "literal"
		color: white
	}

	Text {
		text:  "brand"
		color: customColor.brand
	}
}
```

## Opacity

Every form above takes `/ 0-100` at the end, so one property can set a colour
and its alpha in one line:

```goi
Rectangle {
	background: red / 50
}

Text {
	color: theme.primary / 75
}

Rectangle {
	background: customColor.brand / 30
}

Rectangle {
	background: #411f89 / 50
}
```

`/ 50` is half opaque, `/ 0` is transparent and `/ 100` is opaque. It replaces
the alpha a hex literal or a CSS function already carried, so `#411f8980 / 50`
is the same as `#411f8980` with 50%. Values outside 0–100 are a diagnostic.

A slash inside a CSS function (`rgb(42 123 155 / 50%)`) belongs to that
function; the suffix goes after the whole colour. A shadow's colour takes the
same suffix: `shadow: 0 4 12 2 #000 / 25`.

## In an expression

A role keeps working when an expression picks it, so a conditional row can be
highlighted with the scheme's colour and still follow light/dark:

```goi
for i, row := range store.App.rows {
	TableRow {
		background: i == 0 ? theme.primary : ""

		TableCell {
			value: row.title
		}
	}
}
```

The empty string means "no colour", which is what the other arm needs: without
it the first arm's colour would stay on every row. `customColor.brand`, a
gradient and a CSS keyword all work in an arm too.

## CSS names

All 148 CSS colour names work, bare or quoted. The list is the CSS Color Module
Level 4 one, including the synonyms: `grey` and `gray`, `aqua` and `cyan`,
`fuchsia` and `magenta`, plus `rebeccapurple`.

A bare word must be a CSS keyword. A scheme colour is always a reference, so
`color: white` is the literal and `color: primary` is a diagnostic that asks for
`theme.primary`; no Material role is spelled like a CSS keyword, so the two
never meet.

## CSS functions

`rgb()`, `rgba()`, `hsl()` and `hsla()` are written the way CSS writes them, in
either spelling:

```goi
Text {
	text:  "legacy"
	color: "rgb(42, 123, 155)"
}

Text {
	text:  "modern"
	color: "rgb(42 123 155 / 50%)"
}

Text {
	text:  "alpha"
	color: "rgba(42, 123, 155, 0.5)"
}

Text {
	text:  "hue"
	color: "hsl(200 40% 50%)"
}
```

A function is quoted, because `.goi` would otherwise read the parentheses as an
expression. Channels may be percentages, and the alpha is `0`–`1` or a
percentage.

## Gradients

`background` takes a CSS gradient:

```goi
Column {
	background: "linear-gradient(90deg, rgba(42, 123, 155, 1) 0%, rgba(87, 199, 133, 1) 50%, rgba(237, 221, 83, 1) 100%)"
}

Column {
	background: "radial-gradient(circle, rgba(42, 123, 155, 1) 0%, rgba(87, 199, 133, 1) 50%, rgba(237, 221, 83, 1) 100%)"
}
```

- **linear** runs along an angle. `0deg` points up and `90deg` points right, as
  in CSS; `to right`, `to bottom left` and the other direction words work too,
  and the default is `to bottom`.
- **radial** runs out from the box's centre to its farthest corner. `circle`,
  `ellipse`, `closest-side` and the other size words are accepted, and the
  element's own box is the circle.
- A stop may carry a position: a percentage (`0%`, `50%`, `100%`), a `dp` length
  (`80dp`, including an explicit `0dp` at the start), or a bare number above 1,
  which is also dp (`80`). A bare `0`–`1` number is the old fraction spelling,
  so `0.5` is `50%`. A stop without one is spread evenly between its neighbours,
  and the ends default to 0% and 100%; omitted stops are re-spread when the box
  changes size.
- A stop may name a colour variable instead of a literal: `theme.primary` or
  `customColor.brand`. The gradient follows the scheme and `SetCustomColor` like
  any other colour, and a literal and a role can sit in one gradient.
- The box keeps its `radius` and its `borderColor`/`borderThickness`, drawn on top of
  the fill.
- Only `background` takes a gradient. A gradient on `color` or `borderColor` is a
  checker error: it fills a box, not a stroke or a glyph.

A gradient is a whole value and can be quoted or unquoted:

```goi
Card {
	background: linear-gradient(90deg, theme.primary, customColor.brand 80%)
}
```

`backdropBlur` takes the same gradient shapes, but its stops are blur radii in
dp instead of colours:

```goi
Column {
	background:   #00000033
	backdropBlur: linear-gradient(90deg, 0 0%, 6 60%, 0 100%)
}
```

The peak radius is blurred and the stops fade it in and out, so the glass can be
sharp at the edges and frosted in the middle. A non-finite CSS number such as
`NaN` or `Inf` is rejected as an invalid value rather than drawn.

## Rotating a colour

No: colours do not rotate. But `rotate` is CSS's too, so a turned card keeps its
gradient, its border and its radius:

```goi
Column {
	width:      120
	height:     80
	radius:     8
	background: "linear-gradient(90deg, #2a7b9b, #57c785)"
	rotate:     45deg
}
```

See [Rotate](/guide/rotate/) for every rotate form.

## See also

- [Theming](/guide/theming/) — the scheme, and how to build one.
- [Custom colours](/guide/custom-colors/) — colours the app defines in Go.
- [syntax](/syntax/#colours-and-gradients) — the short reference.
