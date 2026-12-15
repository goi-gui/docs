---
title: "OTPField"
---

A one-time-code input: a row of single-digit cells that fills as the code is
typed.

[All components](/components/)

<p align="center">
  <img src="/img/components/otpfield-light.png" alt="OTPField in light mode" style="max-width:45%; height:auto; margin:0 1%;" />
  <img src="/img/components/otpfield-dark.png" alt="OTPField in dark mode" style="max-width:45%; height:auto; margin:0 1%;" />
</p>

## In a .goi file

```goi
OTPField {
	length:     4
	supporting: "We sent the code to your phone"
}
```

```goi
OTPField {
	value:   "12"
	error:   true
	length:  6
	disabled: false
}
```

## Properties

| Property | Type | Notes |
|---|---|---|
| `length` | number | how many cells the code has; 6 by default |
| `value` | string | the code; digits only, cut to the cell count |
| `supporting` | string | the helper line under the cells; it also carries the error message |
| `error` | bool | paints every cell outline in the error role |
| `disabled` | bool | mutes the cells and blocks input |
| `readOnly` | bool | shows the code and refuses changes |
| `autoFocus` | bool | focuses the row when it first appears |
| `autofill` | enum | password-manager hint: `off`, `name`, `username`, `newUsername`, `email`, `phone`, `password`, `newPassword`, `oneTimeCode`, `address`, `postalCode`, `creditCardNumber`, `creditCardSecurityCode` or `creditCardExpiration`; empty uses `password` when `obscureText` is on |

Every element also accepts the [common properties](/guide/common-properties/).

## Behaviour

The row lays out as many 48dp cells as `length`, 8dp apart, centred in the
width the design gives it; cells shrink together when the width is tight. The
focused cell takes the primary outline and a blinking caret, and the filled
cells carry the digits.

Typing fills the next free cell and replaces the digit under the caret when a
filled cell was pressed. Only digits are accepted, and the code stops at
`length`. Backspace removes the digit before the caret, and pasting a code
fills the free cells. A code that is longer than `length` is cut, and a shorter
`length` truncates the code already there.

The field asks for the numeric keyboard. Enter reports the code through
`onSubmit`; every change reports through `onEdit`.

## Events

| Event | Payload | Notes |
|---|---|---|
| `onEdit` | `string` | the code changed; the payload is the whole code |
| `onSubmit` | `string` | Enter was pressed while the field had focus |

## From Go

```go
code := w.MustByID[*ui.OTPField]("code")
code.Value.Set("1234")
code.Edit.On(func(s string) {
	if len(s) == code.CellCount() {
		verify(s)
	}
})
```
