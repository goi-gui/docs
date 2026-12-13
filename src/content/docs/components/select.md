---
title: "Select"
---

A field that opens a list of options and keeps one. The options are a plain
string list, so a design can write them inline and an app can replace them from
Go.

[All components](/components/)

## In a `.goi` file

```goi
Select {
	label:         "Country"
	placeholder:   "Choose a country"
	options:       ["Türkiye", "Deutschland", "France"]
	selectedIndex: 1
	width:         280
}
```

`selectedIndex` is the choice, and `-1` (the default) shows the placeholder. The
list opens on a press and closes when a row is picked, when the same field is
pressed again, when Escape is pressed, or when a press lands anywhere else. A
second select closes the first.

## Properties

| Property | Type | Notes |
|---|---|---|
| `label` | string | floats above the value once there is one |
| `placeholder` | string | shown while nothing is chosen |
| `options` | list of strings | the choices, in order |
| `selectedIndex` | number | the chosen option; `-1` means none |
| `open` | bool | whether the list is showing; the design can read it |
| `supporting` | string | helper line under the field |
| `error` | bool | paints the field and its helper line in the error role |
| `variant` | enum | `filled` (default) or `outlined` |
| `disabled` | bool | mutes the field and stops the list from opening |
| `readOnly` | bool | shows the value and blocks changes |
| `leadingIcon` | string | Material Symbols ligature at the start |

Every element also accepts the [common properties](/guide/common-properties/).

## Behaviour

A click opens the list under the field, or above it when that leaves more room.
Long lists show at most six rows and scroll with the wheel or by dragging the
list; a chosen row carries a check. A drag does not pick a row, so a finger can
scroll a list on a phone and a tap then picks. The keyboard works once the field has focus: Up and Down move the
highlighted row, Home and End jump to the ends, Enter picks it, Escape closes,
and Tab closes the list and moves on.

A press outside the field and its list dismisses the list and still reaches what
it hit, so a click on a button next to an open select does both.

## From Go

```go
country := w.MustByID[*ui.Select]("country")
country.Options.Set([]string{"Türkiye", "Deutschland", "France"})
country.SelectedIndex.Set(1)
country.Select.On(func(index int) {
	save(index)
})
country.SelectIndex(2) // writes the choice, fires Select and closes
country.SetOpen(true)
country.Toggle()
```

`Selected()` returns the chosen option, or `""` when none is chosen. The field
validates nothing itself: a form checks the choice when it is submitted and sets
`error` (and `supporting`) the way a text field does.
