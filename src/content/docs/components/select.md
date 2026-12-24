---
title: "Select"
---

A field that opens a list of options and keeps one, or several. The options are
a plain string list, so a design can write them inline and an app can replace
them from Go.

[All components](/components/)

<div class="goi-demo" style="height: 348px">
  <iframe src="/wasm/components/index.html?component=select" title="Select live example" loading="lazy"></iframe>
</div>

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

`multiple: true` turns the same field into a multi-select: every row carries a
checkbox, a press toggles it and the list stays open. The choices are written as
a number list, and the field shows the values joined by a comma.

```goi
Select {
	label:           "Toppings"
	options:         ["Cheese", "Olives", "Mushrooms", "Peppers"]
	multiple:        true
	selectedIndices: [0, 2]
	width:           280
}
```

`searchable: true` makes the field take text: opening it empties the field,
typing narrows the list to the options that fuzzily match the text, and the list
opens again when the field is typed in while closed. This works together with
`multiple`.

```goi
Select {
	label:      "Country"
	options:    ["Türkiye", "Deutschland", "France", "Finland"]
	searchable: true
	width:      280
}
```

## Properties

| Property | Type | Notes |
|---|---|---|
| `label` | string | floats above the value once there is one |
| `placeholder` | string | shown while nothing is chosen |
| `options` | list of strings | the choices, in order |
| `selectedIndex` | number | the chosen option in single mode; `-1` means none |
| `multiple` | bool | keeps several choices instead of one |
| `selectedIndices` | list of numbers | the chosen options in multiple mode |
| `searchable` | bool | lets the field take text and filters the options by it |
| `open` | bool | whether the list is showing; the design can read it |
| `supporting` | string | helper line under the field |
| `error` | bool | paints the field and its helper line in the error role |
| `variant` | enum | `filled` (default) or `outlined` |
| `disabled` | bool | mutes the field and stops the list from opening |
| `readOnly` | bool | shows the value and blocks changes |
| `leadingIcon` | string | Material Symbols ligature at the start |
| `filledIcon` | bool | draws every icon of the element in the filled Material Symbols instance; `false` (default) keeps the outlined one |
| `filledLeadingIcon` | bool | fills the leading icon; `filledIcon` fills both |

Every element also accepts the [common properties](/guide/common-properties/).

## Behaviour

A click opens the list under the field, or above it when that leaves more room.
Long lists show at most six rows and scroll with the wheel or by dragging the
list; a chosen row carries a check, or a filled checkbox in multiple mode. A
drag does not pick a row, so a finger can scroll a list on a phone and a tap
then picks. The keyboard works once the field has focus: Up and Down move the
highlighted row, Home and End jump to the ends, Enter picks the row (or toggles
it in multiple mode), Escape closes, and Tab closes the list and moves on.

With `searchable`, matching is fuzzy and case-insensitive, like the command
palette: each whitespace-separated word of the query must be an ordered
subsequence of the option, so "deu" and "dtsch" find Deutschland, and "fi"
finds Finland. Compact and word-start matches rank first while ties keep the
options' order. Up and Down walk only the matches, Home and End are left to
the text, and Enter picks the highlighted match. Closing the list clears the
query, so the field shows the choice again; typing after that reopens the list
with a fresh query. Free text is not kept: a searchable select still picks one
of its options.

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

toppings := w.MustByID[*ui.Select]("toppings")
toppings.Select.On(func(index int) { save(toppings.SelectedValues()) })
toppings.ToggleIndex(1)                          // add 1, or remove it
toppings.SetSelectedIndices([]int{0, 3})         // replace the whole set
toppings.SelectedIndices()                       // [0 3]
toppings.SelectedValues()                        // ["Cheese" "Peppers"]

country.Query()   // what is typed in the open field
country.Matches() // the option indexes the filtered list shows
```

`Selected()` returns the chosen option, or the chosen values joined by a comma,
and `""` when nothing is chosen; a screen reader reads the same string. The
field validates nothing itself: a form checks the choice when it is submitted
and sets `error` (and `supporting`) the way a text field does.
