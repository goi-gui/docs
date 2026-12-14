---
title: "TextField"
---

An editable single-line field with a label that floats out of the way.

[All components](/components/)

<p align="center">
  <strong>filled</strong><br />
  <img src="/img/components/textfield-filled-light.png" alt="TextField filled in light mode" style="max-width:45%; height:auto; margin:0 1%;" />
  <img src="/img/components/textfield-filled-dark.png" alt="TextField filled in dark mode" style="max-width:45%; height:auto; margin:0 1%;" />
</p>

<p align="center">
  <strong>outlined</strong><br />
  <img src="/img/components/textfield-outlined-light.png" alt="TextField outlined in light mode" style="max-width:45%; height:auto; margin:0 1%;" />
  <img src="/img/components/textfield-outlined-dark.png" alt="TextField outlined in dark mode" style="max-width:45%; height:auto; margin:0 1%;" />
</p>

<p align="center">
  <strong>obscured</strong><br />
  <img src="/img/components/textfield-password-light.png" alt="TextField with obscureText and a trailing slot in light mode" style="max-width:45%; height:auto; margin:0 1%;" />
  <img src="/img/components/textfield-password-dark.png" alt="TextField with obscureText and a trailing slot in dark mode" style="max-width:45%; height:auto; margin:0 1%;" />
</p>

<p align="center">
  <strong>revealed</strong><br />
  <img src="/img/components/textfield-revealed-light.png" alt="The same TextField with obscureText off in light mode" style="max-width:45%; height:auto; margin:0 1%;" />
  <img src="/img/components/textfield-revealed-dark.png" alt="The same TextField with obscureText off in dark mode" style="max-width:45%; height:auto; margin:0 1%;" />
</p>

## In a `.goi` file

```goi
TextField {
	label:        "Email"
	keyboardType: emailAddress
	width:        320
}

TextField {
	label:   "Name"
	text:    "Ada"
	variant: outlined
}

TextField {
	label:       "Email"
	placeholder: "you@example.com"
	leadingIcon:        mail
}

TextField {
	label:      "Notes"
	supporting: "Shown under the field"
}

TextField {
	label:       "Password"
	text:        "correct horse"
	obscureText: true
	leadingIcon: lock
}
```

## The floating label

The label sits in the value area while the field is empty, has no placeholder
and is not focused. A value, a placeholder or a press that focuses the field
lifts it: filled fields move it into the top band of the container, outlined
ones move it onto the border. An outlined border is cut behind the floated
label, so the line does not run through it.

Both variants animate the travel, up on focus or content and back down when the
field empties and loses focus. The first frame after a page loads adopts the
design's state without moving, so opening a window does not slide every label.

```goi
TextField {
	label:       "Email"
	placeholder: "you@example.com"
	variant:     outlined
}
```

Without a `label` there is no band to leave: the value and the placeholder are
centered vertically in the field, which is what a search box or a compact form
row wants.

```goi
TextField {
	placeholder: "Search"
	leadingIcon: "search"
}
```

## Leading and trailing bodies

The icon properties take a Material Symbols name. When a field needs something
else there — a reveal button, a clear mark, an avatar — the `$leading` and
`$trailing` slots take any element, and layout centres it in the 40dp column the
icon would use:

```goi
TextField {
	label:       "Password"
	text:        "correct horse"
	obscureText: true

	$leading {
		Icon {
			icon: lock
		}
	}

	$trailing {
		IconButton {
			icon: visibility
		}
	}
}
```

An explicit `leadingIcon` or `trailingIcon` wins over the matching slot, so one
design can take either without a condition: a field with an icon ignores the
body it was given and keeps the field to one icon's width.

## Hiding the value

`obscureText: true` turns a field into a password field: every character paints
as a dot, and the selection, the caret and the IME composition follow the dots,
so the caret still sits on the character it covers. The pair of pictures above
is the same field, once with the setting on and once off.

The value itself does not change — `text`, `onEdit` and `onSubmit` keep the real
string, and the app can flip the setting at any time:

A design can wire a reveal button itself, with the value it wants:

```goi
TextField {
	id:          password
	label:       "Password"
	obscureText: true

	$trailing {
		IconButton {
			icon:    visibility
			onClick: func() { password.setObscureText(false) }
		}
	}
}
```

From Go the state is readable as well, which is what a button that toggles both
ways needs:

```go
password := w.MustByID[*ui.TextField]("password")
password.LeadingIconColor.Set(0x6750A4FF)
password.TrailingIconSize.Set(20)
reveal.OnClick(func(ui.ClickEvent) {
	password.SetObscureText(!password.Obscure.Get())
})
```

`obscureText` is off by default. It hides the value on screen only; it is not
encryption, and a field that must never be read back is a job for the backend.

## Clearing the value

`clear()` empties the field and puts the caret at the start; focus stays where it
was. A trailing clear button needs no Go handler:

```goi
TextField {
	id:          query
	label:       "Search"
	placeholder: "Type to filter"

	$trailing {
		IconButton {
			icon:    close
			onClick: query.clear
		}
	}
}
```

From Go, `field.Clear()` does the same. A `SearchBar` and a `TextArea` accept the
method too.

## Properties

| Property | Type | Notes |
|---|---|---|
| `label` | string | the main text |
| `text` | string | current value |
| `placeholder` | string | shown while the value is empty |
| `supporting` | string | secondary line under the label |
| `error` | bool | paints the outline, label and supporting line in the error role |
| `leadingIcon` | string | leading Material Symbols ligature; wins over `$leading` |
| `leadingIconColor` | color | leading glyph colour; unset keeps the field's hint colour |
| `leadingIconSize` | number | leading glyph box; 0 is the 24dp default |
| `leadingIconWidth`, `leadingIconHeight` | number | leading glyph box on one axis; the shorter axis wins |
| `trailingIcon` | string | trailing Material Symbols ligature; wins over `$trailing` |
| `trailingIconColor` | color | trailing glyph colour; unset keeps the field's hint colour |
| `trailingIconSize` | number | trailing glyph box; 0 is the 24dp default |
| `trailingIconWidth`, `trailingIconHeight` | number | trailing glyph box on one axis; the shorter axis wins |
| `filledIcon` | bool | draws every icon of the element in the filled Material Symbols instance; `false` (default) keeps the outlined one |
| `filledLeadingIcon` | bool | fills only the leading icon; `filledIcon` fills both slots |
| `filledTrailingIcon` | bool | fills only the trailing icon; `filledIcon` fills both slots |
| `variant` | enum | `filled` (default), `outlined` |
| `type` | string | what can be entered: `text` (default), `numeric`, `alpha`, `alphanumeric`, or the characters themselves |
| `keyboardType` | enum | the on-screen keyboard: `text` (default), `multiline`, `number`, `phone`, `datetime`, `emailAddress`, `url`, `visiblePassword`, `name` or `streetAddress` |
| `mask` | string | input mask: `#` a digit, `@` a letter, `*` either, `\` makes the next character literal, everything else literal |
| `color` | color | value, label and placeholder colour; unset keeps onSurface |
| `disabled` | bool | dims the element and blocks input |
| `readOnly` | bool | shows the value and blocks input from changing it |
| `autoFocus` | bool | focuses the field as soon as it is shown; off by default |
| `obscureText` | bool | paints one dot per character, password-style; off by default |
| `autofill` | enum | password-manager hint: `off`, `name`, `username`, `newUsername`, `email`, `phone`, `password`, `newPassword`, `oneTimeCode`, `address`, `postalCode`, `creditCardNumber`, `creditCardSecurityCode` or `creditCardExpiration`; empty uses `password` when `obscureText` is on |

A field's `type` filters what reaches its value, whether it arrives as a
keystroke, a paste or an IME commit. The three names are shortcuts; any other
value is the exact set of characters to allow, matched rune for rune and
case-sensitively. A decimal field writes `type: "0123456789."`; a hex field that
takes a normal `#RRGGBB` writes `type: "0123456789abcdefABCDEF#"`.

```goi
TextField {
	label: "Phone"
	type:  numeric
	mask:  "(###) ###-####"
	width: 320
}

TextField {
	label: "Ticket"
	type:  "ABC123"
}

TextField {
	label: "Hex"
	type:  "0123456789abcdefABCDEF#"
}
```

A `mask` formats the value as it is typed: the literals appear on their own and
the caret moves past them, so typing `5551234567` gives `(555) 123-4567`.
Backspace and Delete remove an entered character and skip the literals between
them. A `type` and a `mask` both apply: a character has to pass the type and fit
the slot. The value keeps the literals, so `onEdit` and `onSubmit` report the
formatted string.

The three slot characters can be shown literally with a backslash. A `.goi`
string spells that backslash twice: `mask: "\\# ###"` shows a leading `#` and
takes three digits, so `123` becomes `# 123`. `\#`, `\@` and `\*` are literal
punctuation, `\\` is a literal backslash, and a backslash before any other
character makes that character literal too.

```goi
TextField {
	label: "Issue"
	mask:  "\\# ###"
}
```

The mask formats input, not a value the design or the app writes: `text` is
shown as written until the field is edited.

A field with `supporting` text reserves a line under its box: its natural height
is 76 instead of 56, so a column leaves room for the helper. An explicit
`height` covers the field and that line together; the fill and outline stop
above it.

The field's box is the design's when it styles one: `background` (solid or a
gradient), `borderColor`/`borderThickness` with the per-side properties, `radius` and
`shadow` replace the variant's fill, outline, shape and elevation. A design
border also wins over the focus colour, so a custom field keeps its own look
while focused.

## Autofill and password managers

`autofill` tells the operating system what a field is for, so a system password
manager can fill it. Android exposes the focused field's hint, label, current
value and bounds to the installed autofill service; filling the field goes
through the same path as screen-reader text entry, so `onEdit` and the design's
state update normally. An obscured field defaults to the `password` hint;
`autofill: off` opts a field out explicitly.

```goi
Column {
	spacing: 12

	TextField {
		id:       loginEmail
		label:    "Email"
		autofill: username
		keyboardType: emailAddress
		width:    320
	}

	TextField {
		id:          loginPassword
		label:       "Password"
		obscureText: true
		autofill:    password
		width:       320
	}
}
```

`autofill` is accepted by `TextField`, `TextArea`, `NumberField`, `OTPField`
and `SearchBar`: use `oneTimeCode` for an OTP row, `newPassword` or
`newUsername` on a sign-up form, and `name`, `email`, `phone`, `address`,
`postalCode` or the credit-card hints where they apply. Moving focus to another
field, or away from the form, clears the hint and asks Android's autofill
manager to commit so a password manager can offer to save the credentials.

Desktop systems do not provide a standard autofill hook for custom-drawn
windows. On desktop, prefill the same fields from Go with a `SecureStore`
entry (and `Authenticate` first when the secret needs a biometric gate), and
save them back after a successful submit; the form stays one `.goi` design
because `autofill` is ignored there.

## Error state

`error: true` paints the outline (or the filled indicator), the label and the
supporting line in the theme's error role, and leaves the value readable. The
message is the design's `supporting` text, so one line says what went wrong:

```goi
TextField {
	id:         email
	label:      "Email"
	supporting: "Enter a full address"
	error:      store.Form.emailInvalid
}
```

A form checks its fields when the submit button is pressed and sets the flag
from Go; nothing is validated by the field itself:

```go
submit.OnClick(func(ui.ClickEvent) {
	email.Error.Set(!strings.Contains(email.Text.Get(), "@"))
})
```

A disabled field keeps its disabled look even with `error: true`.

## From Go

```go
email := w.MustByID[*ui.TextField]("email")
email.OnEdit(func(s string) { draft.Email = s })
email.OnSubmit(func(s string) { save(s) })

password := w.MustByID[*ui.TextField]("password")
password.SetObscureText(true) // and false to reveal the value again
```

Every element also accepts the [common properties](/guide/common-properties/).
