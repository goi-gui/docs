---
title: "Rating"
---

A row of stars for a small score: a product rating, a review, a difficulty.

[All components](/components/)

<p align="center">
  <img src="/img/components/rating-light.png" alt="Rating in light mode" style="max-width:45%; height:auto; margin:0 1%;" />
  <img src="/img/components/rating-dark.png" alt="Rating in dark mode" style="max-width:45%; height:auto; margin:0 1%;" />
</p>

## In a .goi file

```goi
Rating {
	value: 3
	stars: 5
}
```

## Properties

| Property | Type | Notes |
|---|---|---|
| `value` | number | the score, filled from the first star; 0 shows empty stars |
| `stars` | number | how many stars the row has; 5 by default |
| `readOnly` | bool | shows the score and refuses changes |
| `disabled` | bool | mutes the row and refuses changes |

Every element also accepts the [common properties](/guide/common-properties/).

## Behaviour

A press on a star sets the score to that star (the fourth star is 4), and
`onChange` fires with the new value. The row clamps at its ends. While the row
has focus, Left and Right move one star at a time; pressing the row focuses it,
so the keys work straight after a click.

A disabled row keeps its stars and loses their colour; a read-only row looks
normal and ignores presses.

## Events

| Event | Payload | Notes |
|---|---|---|
| `onChange` | `number` | the score changed |

## From Go

```go
rating := w.MustByID[*ui.Rating]("rating")
rating.Value.Set(4)
rating.Change.On(func(v float64) {
	save(int(v))
})
```
