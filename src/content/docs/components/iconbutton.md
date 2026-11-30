---
title: "IconButton"
---

A square button that holds only an icon.

[All components](/components/)

<p align="center">
  <strong>standard</strong><br />
  <img src="/img/components/iconbutton-standard-light.png" alt="IconButton standard in light mode" style="max-width:45%; height:auto; margin:0 1%;" />
  <img src="/img/components/iconbutton-standard-dark.png" alt="IconButton standard in dark mode" style="max-width:45%; height:auto; margin:0 1%;" />
</p>

<p align="center">
  <strong>filled</strong><br />
  <img src="/img/components/iconbutton-filled-light.png" alt="IconButton filled in light mode" style="max-width:45%; height:auto; margin:0 1%;" />
  <img src="/img/components/iconbutton-filled-dark.png" alt="IconButton filled in dark mode" style="max-width:45%; height:auto; margin:0 1%;" />
</p>

<p align="center">
  <strong>tonal</strong><br />
  <img src="/img/components/iconbutton-tonal-light.png" alt="IconButton tonal in light mode" style="max-width:45%; height:auto; margin:0 1%;" />
  <img src="/img/components/iconbutton-tonal-dark.png" alt="IconButton tonal in dark mode" style="max-width:45%; height:auto; margin:0 1%;" />
</p>

<p align="center">
  <strong>outlined</strong><br />
  <img src="/img/components/iconbutton-outlined-light.png" alt="IconButton outlined in light mode" style="max-width:45%; height:auto; margin:0 1%;" />
  <img src="/img/components/iconbutton-outlined-dark.png" alt="IconButton outlined in dark mode" style="max-width:45%; height:auto; margin:0 1%;" />
</p>

## In a `.goi` file

```goi
IconButton {
	icon: favorite
}

IconButton {
	icon:     favorite
	variant:  filled
	selected: true
}

IconButton {
	icon:    favorite
	variant: tonal
}

IconButton {
	icon:    favorite
	variant: outlined
}
```

## Properties

| Property | Type | Notes |
|---|---|---|
| `icon` | string | leading Material Symbols ligature |
| `iconColor` | color | overrides the glyph colour; zero keeps the variant's foreground |
| `iconSize` | number | glyph box in dp for both axes; `0` keeps the automatic size |
| `iconWidth` | number | glyph box width; the shorter side wins, `0` keeps the automatic size |
| `iconHeight` | number | glyph box height; the shorter side wins, `0` keeps the automatic size |
| `filledIcon` | bool | draws every icon of the element in the filled Material Symbols instance; `false` (default) keeps the outlined one |
| `variant` | enum | `standard` (default), `text` (the same look, written for a button with no container), `filled`, `tonal`, `outlined` |
| `disabled` | bool | dims the element and blocks input |
| `selected` | bool | active/selection state |

## From Go

```go
star := w.MustByID[*ui.IconButton]("star")
star.OnClick(func(ui.ClickEvent) {
	on := !star.Selected.Get()
	star.Selected.Set(on)
	if on {
		star.Icon.Set("star")
	} else {
		star.Icon.Set("star_border")
	}
})
```

`iconColor` tints only the glyph. The container, border and state layer keep the
colour the variant gives them. The three glyph cells are settable from Go too:

```go
star.IconSize.Set(36)   // both axes
star.IconWidth.Set(24)  // one axis; the shorter side wins
star.IconHeight.Set(24)
```

The glyph is 24dp in the default 40dp button and keeps that 60% ratio when
`size` (or `width`/`height`) makes the button bigger or smaller. `iconSize`, or
`iconWidth` and `iconHeight`, name the glyph box instead; the glyph fits the
shorter side, like `Icon`.

Every element also accepts the [common properties](/guide/common-properties/).
