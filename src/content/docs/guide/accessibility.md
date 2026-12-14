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

## From Go

`ui.AccessibilityTree` returns the visible semantic tree, parents before
children, with window coordinates and a stable id per node. A platform bridge
serializes it; a test uses it to check that a control reads the way it looks.

```go
for _, n := range ui.AccessibilityTree(w) {
	log.Printf("%d under %d: %s %q %q", n.ID, n.Parent, n.Role, n.Label, n.Value)
}
```

`ui.Announce` asks the platform to speak a line now. Android sends it through
TalkBack; a platform without a screen reader ignores it. Use it for a result a
reader cannot see — a saved file, a failed request, a new message.

```go
ui.Announce("Saved")
```

## Current limits

The semantic tree and overrides are in place, and Android announcements are
wired. The platform **node bridge** — the tree a screen reader explores with
swipe and focus — is the next step: Android's `AccessibilityNodeProvider`, then
AT-SPI on Linux and UIA on Windows. Until then a screen reader cannot navigate
the design by itself, and keyboard traversal is the accessible path: `Tab`
moves between focusable elements, and controls answer their own keys.

`semanticsHidden` and `semanticsLabel` do not change layout or painting. A node
whose box is empty is left out of the tree because there is nothing to point at.