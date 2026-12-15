---
title: "DateRangePicker"
---

A calendar surface that picks a start and an end date. It is the range half of
[DatePicker](/components/datepicker/): one month at a time, a label, and two
ISO dates instead of one.

[All components](/components/)

<p align="center">
  <img src="/img/components/daterangepicker-light.png" alt="DateRangePicker in light mode" style="max-width:45%; height:auto; margin:0 1%;" />
  <img src="/img/components/daterangepicker-dark.png" alt="DateRangePicker in dark mode" style="max-width:45%; height:auto; margin:0 1%;" />
</p>

## In a .goi file

```goi
DateRangePicker {
	label:  "Trip dates"
	start:  "2026-12-14"
	end:    "2026-12-20"
	width:  328
	height: 480
}
```

## Properties

| Property | Type | Notes |
|---|---|---|
| `label` | string | the caption above the calendar |
| `start` | string | the range's first date as `YYYY-MM-DD`; empty means none |
| `end` | string | the range's last date as `YYYY-MM-DD`; empty means the range is open |
| `readOnly` | bool | shows the range and blocks clicks from changing it |

This is a container: `spacing` and its alias `gap`, `crossAxisAlign` and
`mainAxisAlign` are the shared container properties described on
[Common properties](/guide/common-properties/#containers-and-spacing).

## Behaviour

The month shown is the start's month; the arrows in the header move one month at
a time and leave the values alone. The header line names the range while it is
picked: `Select a range`, then `2026-12-14 – …`, then the two dates.

A click with no complete range opens it: the first date becomes `start`. The
next click closes it as `end`; a click before `start` swaps the two, so the
range is always ordered. Once both dates are set, the next click starts a fresh
range at that date. The endpoints take the primary fill, the days between them
the primary container colour, and today an outline.

The picker draws its own grid, so the cells are not nodes: a click is mapped
back through the same geometry the painter used (`paint.DateLayoutOf`).

## From Go

```go
picker := w.MustByID[*ui.DateRangePicker]("range")
picker.OnRange(func(start, end string) {
	search(start, end) // end is "" while the range is still open
})
picker.Start.Set("2026-12-14")
picker.End.Set("2026-12-20")
picker.Pick("2026-12-21") // the same step a day click takes
```

`Start`, `End` and `ReadOnly` are ordinary properties. `Pick` applies one
clicked ISO date and emits the range; it is what a test or a custom calendar
uses.

Every element also accepts the [common properties](/guide/common-properties/).
