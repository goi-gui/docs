---
title: "RefreshIndicator"
---

Wraps a scrollable child and turns a pull at the top edge into a refresh. The
ring follows the finger, fires `onRefresh` when the pull passes 64dp, and keeps
spinning while the `refreshing` property is true.

[All components](/components/)

<p align="center">
  <img src="/img/components/refreshindicator-light.png" alt="RefreshIndicator in light mode" style="max-width:45%; height:auto; margin:0 1%;" />
  <img src="/img/components/refreshindicator-dark.png" alt="RefreshIndicator in dark mode" style="max-width:45%; height:auto; margin:0 1%;" />
</p>

## In a `.goi` file

```goi
RefreshIndicator {
	id:     feed
	height: 320

	Column {
		width:  100%
		scroll: true

		ListItem { label: "First item" }
		ListItem { label: "Second item" }
		ListItem { label: "Third item" }
		ListItem { label: "Fourth item" }
		ListItem { label: "Fifth item" }
	}
}
```

The child is laid out like a `Stack`: an undeclared child fills the box. Use
one scrollable child inside it.

## Properties

| Property | Type | Notes |
|---|---|---|
| `refreshing` | bool | shows the running spinner; set it back to false when the work is done |
| `disabled` | bool | stops a pull from starting a refresh |
| `crossAxisAlign` | enum | `start`, `center`, `end`, `stretch`; placement across the wrapper |
| `mainAxisAlign` | enum | `start`, `center`, `end`, `stretch`; placement along the wrapper |
| `onRefresh` | event | fires when a release passes the threshold |

The event takes no parameters:

```goi
store Feed {
	onRefresh func()
}

RefreshIndicator {
	onRefresh: store.Feed.onRefresh

	Column { scroll: true /* … */ }
}
```

## Behaviour

A downward drag that reaches the top of the scroll area becomes a pull instead
of an edge glow. The ring fills as the pull approaches `RefreshThreshold` (64dp)
and stops growing at 96dp. Releasing past the threshold sets `refreshing` to
true, emits `onRefresh` and starts the spinner; releasing short of it drops the
ring back without firing. While `refreshing` is true the framework keeps a
frame loop running for the spinner, even if the app has nothing else animating.
Clear `refreshing` from Go when the data has loaded; the spinner then
disappears. The drag is consumed by the refresh, so the scroll offset does not
move while the pull is live.

## From Go

```go
feed := w.MustByID[*ui.RefreshIndicator]("feed")
feed.OnRefresh(func() {
	go loadFeed() // app.Post the result back to the UI goroutine
})
// when loadFeed finishes:
feed.Refreshing.Set(false)
feed.Disabled.Set(false)
```

Every element also accepts the [common properties](/guide/common-properties/).
