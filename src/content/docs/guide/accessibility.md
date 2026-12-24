---
title: "Accessibility"
---

goi derives an accessible name, role and state from every control, and lets a
design override them. The semantic tree is available from Go for a platform
bridge, and `ui.Announce` asks a phone's screen reader to read a line now.

## In a `.goi` file

```goi
Button {
	label: "Save"
	semanticsHint: "Writes the changes"
}

TextField {
	label: "Email"
	semanticsHint: "We only use it for the receipt"
}

Rectangle {
	width:  32
	height: 32
	radius: 16
	background: theme.error

	semanticsLabel: "Recording"
	semanticsRole:  button
	semanticsHint:  "Stops the recording"
}

Text {
	text: "Decorative label"
	semanticsHidden: true
}
```

## Properties

Every element accepts these common properties:

| Property | Type | Notes |
|---|---|---|
| `semanticsLabel` | string | the accessible name; overrides the label or text the kind would use |
| `semanticsHint` | string | a short explanation of what the element does |
| `semanticsValue` | string | the value a reader announces, such as a score or a formatted number |
| `semanticsRole` | enum | `button`, `link`, `text`, `heading`, `image`, `textbox`, `checkbox`, `radio`, `switch`, `slider`, `combobox`, `list`, `listitem`, `tree`, `treeitem`, `menu`, `menubar`, `menuitem`, `tab`, `tablist`, `table`, `row`, `cell`, `columnheader`, `dialog`, `alert`, `progressbar`, `separator`, `group`, `navigation` |
| `semanticsHidden` | bool | keeps the element and its subtree out of the semantic tree, for decoration |

Without an override, the kind supplies the role and the visible text supplies
the name: a `Button` is a button, a `TextField` is a textbox with its label and
value, a `Checkbox`/`Switch` is checked or not, a `Tab`/`ListItem`/`TreeItem`
carries its selected state, an `Accordion` and a `MenuButton` carry whether they
are open, and a `Slider`/`Rating`/progress bar carries its value. A `Text` with
a display, headline or title role is a heading; everything else is text.

Newer components map as follows:

| Component | Role / state |
|---|---|
| `Stepper` / `Step` | `list` / `listitem`; current step `selected`, value `"N of M"` |
| `Timeline` / `TimelineItem` | `list` / `listitem`; `time` becomes the value, `label`/`supporting` name/hint |
| `TransferList` | `listbox`; value is the selected option list; Up/Down/Enter/Space/Right/Left keyboard moves rows and updates the value |
| `TreeTable` / `Table` | `table`, `row`, `cell`, `columnheader`; expanded rows and selected cells/rows expose state from the tree |
| Charts (`LineChart`, `HeatmapChart`, `SankeyChart`, ...) | `image` with the design's `semanticsLabel` and a value summary such as `"3 categories, 2 series"`; give each chart a meaningful label |
| `Shader` / `Model3D` / `CameraView` | `image` (`"Custom shader"`, `"3D model"`, `"Camera preview"` defaults); shader compile error/model load error/camera state appear as hint/value |

Give print/PDF action buttons an explicit label such as `semanticsLabel:
"Print report"` (the visible button label is used by default) because they are
ordinary `Button` elements calling `Window.Print`, `SavePDF` or `Capture`.

Screen-reader focus order follows tree order; interactive controls are focusable
unless explicitly disabled or `focusable: false`. Transfer lists, steppers,
tables, charts and buttons expose pointer and keyboard paths through the same
tree, so a control's semantic state updates immediately after either input.

## From Go

`ui.AccessibilityTree` returns the visible semantic tree, parents before
children, with window coordinates and a stable id per node. A platform bridge
serializes it; a test uses it to check that a control reads the way it looks.

```go
for _, n := range ui.AccessibilityTree(w) {
	log.Printf("%d under %d: %s %q %q", n.ID, n.Parent, n.Role, n.Label, n.Value)
}
```

`ui.AccessibilitySnapshot()` returns the same tree as the JSON string the
Android activity consumes; a test can compare it directly. `ui.Announce` asks
the platform to speak a line now. Android sends it through
TalkBack; a platform without a screen reader ignores it. Use it for a result a
reader cannot see — a saved file, a failed request, a new message.

```go
ui.Announce("Saved")
```

## High contrast

`ui.NewThemeFromSeedContrast` builds the same scheme with a contrast level from
`0` to `1`. Level `0` is the Material 3 baseline; level `1` pushes text,
outlines, filled buttons and their containers further apart, so boundaries stay
visible at a glance or through a low-vision filter.

```go
seed := ui.Opaque(0x006B5F)
win.DefineTheme(ui.NewThemeFromSeedContrast(seed, false, 0))
win.DefineTheme(ui.NewThemeFromSeedContrast(seed, false, 1)) // the same name
```

Register the high-contrast scheme under the **same name** as the standard one;
the design keeps naming its theme, and the colour change crossfades like any
other scheme. The roles follow the level, so a design does not need to know
which one is on; it can read `app.reduceMotion` for its own motion choices.

## Reduced motion

One switch turns the framework's animations into hard cuts:

```go
app.SetReducedMotion(true)  // or win.SetReducedMotion(true)
win.SetReducedMotion(false) // back to motion
```

`App.SetReducedMotion` wins over the platform preference; without a call, the
app follows it:

- **Android** reads the system's *Remove animations* setting (`ANIMATOR_DURATION_SCALE`
  or `TRANSITION_ANIMATION_SCALE` is zero) on resume.
- **Desktop** follows `GOI_REDUCED_MOTION=1` (or `true`/`yes`/`on`); an app can
  also wire its own preference into `ui.SetPlatformReducedMotion`.
- **Browser** follows the page's `prefers-reduced-motion: reduce` media query
  and updates while the page is open.

The switch covers page transitions, `in`/`out` effects, property transitions,
accordions, keyed-list flips, tweens, switch handles, floating field labels,
theme crossfades and press ripples. Decorative loops stop moving: wavy progress,
skeleton shimmer and loading shapes hold a still pose, and a `Hero` no longer
flies. A design can read it as `app.reduceMotion` for its own choices.

Scrolling physics (a fling or an overscroll settle), video and GIF/SVG content
keep their own timing: they are the content the user came for, not interface
motion.

## Android

The generated activity carries a transparent `GoiA11yView` with an
`AccessibilityNodeProvider`. TalkBack can explore the tree, focus a node, click
it, and replace a text field's value; those actions come back to the UI
goroutine through `ui.PerformAccessibilityAction`. Announcements go through
`ui.Announce`. The virtual nodes carry the same bounds as the drawing, so
exploring by touch follows what is on screen.

The remaining limits are desktop bridges (AT-SPI on Linux, UIA on Windows) and
fine-grained actions: a slider or rating focuses rather than steps, a banner's
action is part of the banner rather than a separate node, and a table cell
selects its row through a normal click rather than a row action. Expanded state
is read from the name and role for now.

`semanticsHidden` and `semanticsLabel` do not change layout or painting. A node
whose box is empty is left out of the tree because there is nothing to point at.