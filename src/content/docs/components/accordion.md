---
title: "Accordion"
---

A header with a body that opens and closes under it, for details a page keeps
out of the way until someone asks for them.

[All components](/components/)

<p align="center">
  <img src="/img/components/accordion-light.png" alt="Accordion in light mode" style="max-width:45%; height:auto; margin:0 1%;" />
  <img src="/img/components/accordion-dark.png" alt="Accordion in dark mode" style="max-width:45%; height:auto; margin:0 1%;" />
</p>

## In a .goi file

```goi
Accordion {
	label:      "Shipping details"
	supporting: "Takes 3-5 working days"
	width:      100%

	Column {
		padding: 16
		gap:     8

		Text { text: "Orders leave the warehouse the next working day." role: bodyMedium }
		Text { text: "Tracking arrives by e-mail." role: bodyMedium }
	}
}
```

The children are the body. A header is painted by the accordion itself, so a
body starts with the content, not a row of its own.

## Properties

| Property | Type | Notes |
|---|---|---|
| `label` | string | the header title |
| `supporting` | string | a second header line; the band grows from 56 to 72dp |
| `leadingIcon` | string | a Material Symbols glyph before the title |
| `trailingIcon` | string | overrides the arrow; by default it is `expand_more` closed and `expand_less` open |
| `filledIcon` | bool | draws every icon of the element in the filled Material Symbols instance; `false` (default) keeps the outlined one |
| `filledLeadingIcon` | bool | fills only the leading icon; `filledIcon` fills both slots |
| `filledTrailingIcon` | bool | fills only the trailing icon; `filledIcon` fills both slots |
| `expanded` | bool | whether the body is showing; `false` by default |
| `disabled` | bool | mutes the header and stops it from opening |

Every element also accepts the [common properties](/guide/common-properties/).

## Behaviour

A press on the header flips `expanded` and fires `onToggle` with the new state.
A press in the body belongs to the body, so a button there does not close the
accordion. The box hugs its content: closed it is the header band, open it adds
the body's height, and a column around it follows without a declared height.

The body opens and closes over 200ms with an ease-in-out curve: its room grows
(or shrinks) every frame and the content below moves with it instead of jumping.
A design that loads with `expanded: true` starts open without playing the
motion, and a press in the middle of the motion turns it around from the share
already open rather than restarting.

## Events

| Event | Payload | Notes |
|---|---|---|
| `onToggle` | `bool` | the header was pressed; the payload is the new state |

## From Go

```go
details := w.MustByID[*ui.Accordion]("details")
details.Expanded.Set(true)
details.OnToggle(func(open bool) {
	log.Print("details: ", open)
})
```
