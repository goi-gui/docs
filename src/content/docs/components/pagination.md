---
title: "Pagination"
---

A row of page numbers with a previous and a next arrow, for a table or a list
that shows one page at a time.

[All components](/components/)

<p align="center">
  <img src="/img/components/pagination-light.png" alt="Pagination in light mode" style="max-width:45%; height:auto; margin:0 1%;" />
  <img src="/img/components/pagination-dark.png" alt="Pagination in dark mode" style="max-width:45%; height:auto; margin:0 1%;" />
</p>

## In a .goi file

```goi
Pagination {
	page:  2   // 0-based: the third page
	pages: 20
	width: 400
}
```

Up to seven pages are all shown. Beyond that the row keeps the first, the last
and the current page with one neighbour on each side, and draws an ellipsis
where the numbers jump.

## Properties

| Property | Type | Notes |
|---|---|---|
| `page` | number | the current page, from 0 |
| `pages` | number | how many pages there are; at least one |

Every element also accepts the [common properties](/guide/common-properties/).

## Behaviour

The row is as wide as its controls and sits in the middle of its box, so a
`width: 100%` centres it on the page. Every control is a 40dp square with a 4dp
gap; on a narrow box, such as a phone, the squares shrink so the last arrow stays
on screen. The current page is filled, the arrows dim at the first and last page
and do nothing there.

## Events

| Event | Payload | Notes |
|---|---|---|
| `onSelect` | `int` | the page that was picked, from 0 |

## From Go

```go
pages := w.MustByID[*ui.Pagination]("pages")
pages.Pages.Set(20)
pages.Select.On(func(page int) {
	load(page)
})
pages.Page.Set(3) // jumps without firing Select
```

The keyboard works while the row has focus: Left and Right move one page, Home
and End go to the first and last. A click on the row focuses it, so the keys
work straight after a press.
