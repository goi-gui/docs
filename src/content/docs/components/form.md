---
title: "Form"
---

Groups input fields, checks them together and gives their error messages a
field to live in. A form lays its fields out as a [Column](/components/column/)
and submits on Enter from any field inside it.

[All components](/components/)

<p align="center">
  <img src="/img/components/form-light.png" alt="Form in light mode" style="max-width:45%; height:auto; margin:0 1%;" />
  <img src="/img/components/form-dark.png" alt="Form in dark mode" style="max-width:45%; height:auto; margin:0 1%;" />
</p>

## In a `.goi` file

```goi
Form {
	id:      signup
	padding: 16
	spacing: 12

	TextField {
		id:         email
		label:      "Email"
		supporting: "We never share it"
		width:      100%
	}

	TextField {
		id:         name
		label:      "Name"
		width:      100%
	}

	Button {
		id:      create
		label:   "Create account"
		variant: filled
	}
}
```

## Properties

`Form` takes the layout properties of a [Column](/components/column/):
`spacing`, its alias `gap`, `crossAxisAlign` (default `stretch`) and
`mainAxisAlign`.

| Property | Type | Notes |
|---|---|---|
| `onSubmitForm` | event | fires after a submit with whether every validator passed |

The event is named `onSubmitForm` because `onSubmit` already belongs to a text
field, where it carries that field's value:

```goi
store App {
	onSubmitted func(valid bool)
}

Form {
	onSubmitForm: store.App.onSubmitted

	TextField { label: "Email" supporting: "We never share it" }
}
```

## From Go

```go
form := w.MustByID[*ui.Form]("signup")
form.SetValidator("email", func(value string) string {
	if !strings.Contains(value, "@") {
		return "Enter a valid email"
	}
	return ""
})
form.SetValidator("name", func(value string) string {
	if strings.TrimSpace(value) == "" {
		return "Name is required"
	}
	return ""
})
form.OnSubmit(func(valid bool) {
	if valid {
		createAccount()
	}
})
w.MustByID[*ui.Button](w, "create").OnClick(func(ui.ClickEvent) {
	w.SubmitForm(form)
})
```

`Submit` runs every validator, writes each message into the field's error state
and supporting line, emits `onSubmitForm` with the result and returns whether
the form passed. `Window.SubmitForm` is the same submit with the live window's
focus handling: it focuses and scrolls the first failing field. Pressing Enter
in a single-line field inside the form takes the same path; a multiline field
still inserts a newline.

`ValidateAll` runs the validators without emitting, `FirstInvalid` names the
first failing id, `Error` and `Errors` read the messages, and `Reset` clears
them all. Editing a field through the pointer or keyboard clears that field's
error and restores the supporting line it had before validation. A validator is
matched to an id inside the same form; an unknown id fails with
`field not found`. Validators run in registration order.

## Values and errors

A validator receives the field's current value as a string: the text of a
`TextField`, `TextArea`, `NumberField` or `SearchBar`; the stated value of an
`OTPField`; the selected option of a `Select` (multiple values joined by
`", "`); `"start – end"` for a `DateRangePicker`; and `"true"` or
`"false"` for a `Checkbox`, `RadioButton` or `Switch`. `Form.Value(id)` reads
the same value outside a validator.

The message is painted through the field's `error` state and `supporting`
line. The text inputs, `Select` and `TextArea` have those; a checkbox or a
switch keeps its message in `Errors` and can show it in a design's own status
line. Validation never overwrites the design's supporting text permanently:
clearing the error restores the original line.

Every element also accepts the [common properties](/guide/common-properties/).
