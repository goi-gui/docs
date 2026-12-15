---
title: "NumberField"
---

A text field for a number, with an up/down stepper on its trailing edge.

[All components](/components/)

<p align="center">
  <img src="/img/components/numberfield-light.png" alt="NumberField in light mode" style="max-width:45%; height:auto; margin:0 1%;" />
  <img src="/img/components/numberfield-dark.png" alt="NumberField in dark mode" style="max-width:45%; height:auto; margin:0 1%;" />
</p>

## In a .goi file

```goi
NumberField {
	label: "Quantity"
	value: 2
	min:   1
	max:   99
	step:  1
}
```

```goi
NumberField {
	label:      "Budget"
	supporting: "In thousands"
	value:      12.5
	step:       0.5
	width:      240
}
```

## Properties

| Property | Type | Notes |
|---|---|---|
| `value` | number | the number the field holds; the text follows it |
| `min` | number | the lower bound; unwritten means unbounded |
| `max` | number | the upper bound; unwritten means unbounded |
| `step` | number | how far the steppers and arrow keys move; 1 by default |
| `label` | string | the floating field label |
| `placeholder` | string | the hint shown while the value is empty |
| `supporting` | string | the helper line under the field; it also carries the error message |
| `error` | bool | paints the field in its error state |
| `variant` | string | `filled` (default) or `outlined` |
| `disabled` | bool | mutes the field and blocks input |
| `readOnly` | bool | shows the value and refuses changes |
| `autoFocus` | bool | focuses the field when it first appears |
| `autofill` | enum | password-manager hint: `off`, `name`, `username`, `newUsername`, `email`, `phone`, `password`, `newPassword`, `oneTimeCode`, `address`, `postalCode`, `creditCardNumber`, `creditCardSecurityCode` or `creditCardExpiration`; empty uses `password` when `obscureText` is on |

Every element also accepts the [common properties](/guide/common-properties/).

## Behaviour

Typing accepts digits, a sign and a decimal separator: a comma is what a phone's
number pad offers in much of Europe, and it commits like a dot. The field is
still plain text while it has focus, so a half-typed `-` or `1.` does not run
through the model. Enter or leaving the field parses the text, clamps it into the written
range and writes the normalized form back; text that does not parse restores the
last good number. `onChange` fires only when the number actually moved.

Up and Down step a focused field instead of moving the caret, and the trailing
chevrons step it without taking focus, so a phone does not open its keyboard for
a tap on `+`. The field asks the platform for the numeric keyboard. A design
value outside its own range is clamped on the first layout.

A read-only field shows its number and dims the steppers; a disabled field also
mutes the text.

## Events

| Event | Payload | Notes |
|---|---|---|
| `onChange` | `number` | the number moved, from the steppers, the arrow keys, or a committed text |

## From Go

```go
qty := w.MustByID[*ui.NumberField]("qty")
qty.Value.Set(4)
qty.Min.Set(1) // writing a bound is what makes it count
qty.Change.On(func(v float64) {
	log.Print("quantity: ", v)
})
```
