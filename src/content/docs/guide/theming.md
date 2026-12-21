---
title: "Theming"
---

A goi app draws every colour from a **scheme**: a complete set of Material 3
colour roles plus a type scale. One design serves light and dark because it names
roles, never hex values, for anything that should adapt.

```goi
Text {
	text:  "Hello"
	color: theme.primary
}

Rectangle {
	background: theme.surfaceContainerHigh
}
```

A role is a name, not a value. When the scheme changes, the same design redraws
in the new colours with no reload.

## The built-in schemes

Two are always registered:

| Name | Mood |
|---|---|
| `light` | the baseline light scheme |
| `dark` | the baseline dark scheme |

A design picks one of three ways:

```goi
Window {
	theme: light // always light
}

Window {
	theme: dark // always dark
}

Window {
	theme:           app.systemMode     // follow the desktop setting
	themeTransition: crossfade 500ms   // or wipe 500ms; none turns it off
}
```

Replacing a registered seed with `DefineTheme` is a scheme change too, so the
same transition runs when a colour swatch picks a new seed. `crossfade` blends
every role; `wipe` reveals the new scheme from the top down behind a wide
gradient edge whose content melts in a progressive blur; `none` turns the
transition off.

`theme: app.systemMode` reads the desktop's preference on every frame, so a
design follows the OS when it switches at night. On Linux the preference comes
from the desktop portal, and its setting change is watched separately, so the
window follows it even while another window has focus. When the portal reports
no colour-scheme preference, the GTK theme name decides light or dark, and a
one-second check covers a theme manager that only changes that name. From Go,
`Window.SystemMode()` reports what the desktop says, and `Window.Mode()` reports
what the window is actually showing.

## The roles

The scheme is the Material 3 role set. The pairs to reach for:

- **Surface**: `surface`, `surfaceDim`, `surfaceBright`, and the containers
  `surfaceContainerLowest` … `surfaceContainerHighest`, with `onSurface` for
  text on any of them.
- **Primary**: `primary`, `onPrimary`, `primaryContainer`,
  `onPrimaryContainer`; the same shape for `secondary`, `tertiary` and `error`.
- **Outline**: `outline` for a strong border, `outlineVariant` for a separator.
- **Inverse**: `inverseSurface`, `onInverseSurface`, `inversePrimary` for a
  snackbar or a tooltip.
- **Shadow and scrim**: `shadow`, `scrim`.

A role name is what `theme.<role>` takes, and the whole list completes after
`theme.` in the editor.

## Building a scheme

Start from a built-in one, change the roles the brand owns, and define it on the
window. A scheme is registered under its own `Name`, so Go and the design share
one spelling:

```go
brand := ui.M3LightTheme() // a copy; the built-in one stays intact
brand.Name = "brand"
brand.Colors.Primary = 0x411F89FF
brand.Colors.OnPrimary = 0xFFFFFFFF
brand.Colors.PrimaryContainer = 0xEADDFFFF
brand.Colors.OnPrimaryContainer = 0x21005DFF
brand.Colors.Surface = 0xFFFBFEFF
brand.Colors.OnSurface = 0x1C1B1FFF

app, _ := ui.NewApp()
win, _ := app.LoadWindow("main.goi")
win.DefineTheme(brand)
```

Then the design names it:

```goi
Window {
	theme: brand
}
```

`M3LightTheme()` and `M3DarkTheme()` both return a fresh `*ui.Theme`, so editing
one never changes the other design that uses the built-in scheme. `Theme.Dark`
records the mood for a hand-built scheme.

`DefineTheme` may run after `LoadWindow` — inside `Bind` is the usual place — and
a design may name the scheme before it exists. The frame after the call resolves
the name, so no reload is needed. Defining the same name again replaces it, which
is how a live accent colour reaches the design.

A scheme carries its mood in `Theme.Dark`. That is what `app.dark` and `app.mode`
read, so a hand-built dark scheme reads as dark even if its colours are unusual.

`OSLightTheme()` and `OSDarkTheme()` build the scheme from the desktop accent
colour. When an accent is readable they carry the names `os-light` and
`os-dark`, so registering them with `DefineTheme` offers them in a design:

```go
win.DefineTheme(ui.OSLightTheme()) // Name is "os-light"
win.DefineTheme(ui.OSDarkTheme())  // Name is "os-dark"
```

```goi
Window {
	theme: os-dark
}
```

When the platform has no readable accent they return the baseline schemes
instead, named `baseline-light` and `baseline-dark` (the same colours as
`M3LightTheme()` / `M3DarkTheme()`). If the design still asks for `os-light` or
`os-dark`, set the returned scheme's `Name` before calling `DefineTheme`.

When a design names no theme, that choice is automatic: an available accent is
used in the system's current light or dark mood, otherwise the Material 3
baseline is used. An explicit `theme:` in the design or a scheme registered
with `DefineTheme` always wins. While the app runs, changes to the desktop
accent or the light/dark mood refresh the OS schemes and the automatic default
without a reload; a failed read keeps the last valid colour.

The accent comes from the desktop where one is exposed:

- On Linux, Dank Material Shell's generated light and dark palettes are used
  as-is when DMS is running, so surfaces, containers and text roles match DMS.
  Otherwise the portal's `accent-color`, KDE's `kdeglobals` and GNOME's
  `org.gnome.desktop.interface accent-color` gsettings key are tried in that
  order.
- On Windows the DWM `AccentColor` registry value is read, and on macOS
  `NSColor.controlAccentColor` through purego.
- On Android 12+ `system_accent1_500` is read, and older releases use the
  theme's `colorAccent`. iOS has no user accent and keeps the default scheme.

## From a seed colour

`NewThemeFromSeed` builds a whole scheme from one colour, in either mood. The
seed sets the hue; every role's tone follows Material 3:

```go
seed := uint32(0x6750A4FF) // 0xRRGGBBAA, the same form a role uses

win.DefineTheme(ui.NewThemeFromSeed(seed, false)) // named lightFromSeed
win.DefineTheme(ui.NewThemeFromSeed(seed, true))  // named darkFromSeed
```

The names are fixed by the mood, so the design selects one without any string
plumbing:

```goi
Window {
	theme: lightFromSeed
}
```

- `primary` is the seed's hue at the seed's own chroma, capped at Material's 48,
  `secondary` the same hue at a quarter of it, `tertiary` sits 60° around the
  wheel, and the neutrals keep a trace of the seed. A vivid seed therefore gives
  a vivid primary: the baseline `#6750A4` stays `#6750A4` at tone 40.
- A rose scheme is a magenta seed such as `0xE91E63FF` or `0xD81B60FF`. Its
  `primaryContainer` is the pale pink a button or a selected chip uses, and
  `tertiary` lands on a warm brown, because Material turns the accent 60° away.
- A muted seed gives a muted scheme; the chroma is clamped so a nearly grey seed
  cannot produce a saturated hue.
- The palette is derived in CIELCh rather than Material's HCT, so the result is
  close to a Material scheme without a CAM16 implementation. A tone that would
  leave sRGB has its chroma lowered until it fits, which keeps every role
  readable.
- Defining a seed scheme again with a new seed replaces it in place, so a colour
  picker can re-theme a running app.

See the `seed` example for a light/dark switch and three seeds.

## High contrast

`NewThemeFromSeedContrast` takes a seed, a mood and a contrast level from `0` to
`1`. The level keeps the hue and the role names, and moves the tones apart:
text and outlines get further from the surface, filled roles get deeper in light
and lighter in dark, and container text gets stronger too.

```go
win.DefineTheme(ui.NewThemeFromSeedContrast(ui.Opaque(0x006B5F), false, 0))
win.DefineTheme(ui.NewThemeFromSeedContrast(ui.Opaque(0x006B5F), false, 1))
```

Define the two levels under the same name, so the design's `theme:` stays put
and a toggle is a `DefineTheme` call. The scheme crossfades like any other
theme change; with reduced motion on it snaps.

## A light and a dark scheme together

Define one name per mood and switch between them when the OS does:

```go
win.DefineTheme(brandLight) // Theme.Name = "brandLight", Dark = false
win.DefineTheme(brandDark)  // Theme.Name = "brandDark",  Dark = true
```

`theme: app.systemMode` cannot know which of the two to pick, so an app that
defines two takes the switch itself:

```go
win.Bind(func(w *ui.Window) error {
	apply := func(dark bool) {
		name := "brandLight"
		if dark {
			name = "brandDark"
		}
		w.Root().Theme.Set(name)
	}
	if w.SystemMode() == ui.ModeDark {
		apply(true)
	}
	return nil
})
```

## Type scale

A scheme also owns the type scale: the sizes and weights behind
`role: "titleLarge"` and the rest. `Theme.Type` is that scale, and a scheme that
wants a different body size sets it there instead of in every `Text`.

## What a role is not

- A role is not a custom colour. `theme.primary` is always the scheme's primary;
  the app's own names live under `customColor.` — see
  [Custom colours](/guide/custom-colors/).
- A role is not a literal. `#3b82f6` and `white` stay the same in both schemes;
  `theme.primary` does not. Use the first for a deliberate fixed colour, the
  second for anything that should adapt.
- A role inside a gradient string is not resolved. Gradients are parsed once from
  their string, so use literals there.

## See also

- [Colours](/guide/colours/) — every colour form, and gradients.
- [Custom colours](/guide/custom-colors/) — colours the app defines.
- [syntax](/syntax/#colours-and-gradients) — the short reference.
