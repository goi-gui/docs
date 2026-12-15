---
title: "TransferList"
---

Two lists with arrow buttons between them, for moving options from the available
source pane to a selected target pane and back. The target pane holds indexes
into `options`, so the app can read or replace the selection from Go.

[All components](/components/)

<p align="center">
  <img src="/img/components/transferlist-light.png" alt="TransferList in light mode" style="max-width:45%; height:auto; margin:0 1%;" />
  <img src="/img/components/transferlist-dark.png" alt="TransferList in dark mode" style="max-width:45%; height:auto; margin:0 1%;" />
</p>

## In a `.goi` file

```goi
TransferList {
	id:              permissions
	width:           100%
	sourceLabel:     "Available"
	targetLabel:     "Granted"
	options:         ["Read", "Write", "Delete", "Share", "Admin"]
	selectedIndices: [0, 1]
}
```

Both panes keep the original option order. `selectedIndices` is the list of
zero-based indexes currently in the target pane; invalid and duplicate indexes
are ignored. The default height reserves a header plus up to five rows; set
`height` to show more rows at once. A pane with more rows than fit scrolls with
the mouse wheel or touchpad, and the active row stays visible while navigating
with the keyboard.

Each pane highlights one row at a time. Click a row to highlight it, then press
the top arrow to move a highlighted source row to the target pane, or the bottom
arrow to move a highlighted target row back. On the keyboard, Up and Down walk
the active pane, Left and Right switch panes, Home and End jump to the ends, and
Enter or Space moves the highlighted row across. `disabled: true` blocks every
interaction and dims the list; `readOnly: true` keeps the normal look but ignores
presses and keys.

In a right-to-left window the source pane sits on the right, the target pane on
the left, the arrow icons point the matching way and text aligns to the trailing
edge.

## Properties

| Property | Type | Default | Notes |
|---|---|---|---|
| `options` | list of strings | — | every option, referenced by index |
| `selectedIndices` | list of numbers | — | indexes currently in the target pane |
| `sourceLabel` | string | `"Available"` | header of the source pane; empty hides it |
| `targetLabel` | string | `"Selected"` | header of the target pane; empty hides it |

The component also accepts `height`, `width`, `disabled`, `readOnly`, `visible`
and the other [common properties](/guide/common-properties/).

## From Go

Moving a row across updates `selectedIndices` and emits `OnSelect` with that
option's index. The handler receives the same index whether the row moved into
the target pane or back to the source:

```go
perms := w.MustByID[*ui.TransferList]("permissions")
perms.OnSelect(func(index int) {
	// selectedIndices is already updated when the handler runs
	labels := perms.SelectedValues()
	_ = labels
})

// Restore a saved selection, dropping indexes the current options no longer have.
perms.SetSelectedIndices([]int{0, 3})
```

Helpful methods:

- `SelectedIndices()` / `TargetIndices()` — the selected indexes, normalized and
  in option order. `SourceIndices()` returns the remaining indexes in option
  order.
- `SelectedValues()` — the labels of the selected options in option order.
- `SetSelectedIndices([]int)` — replace the target pane's contents.
- `MoveToTarget(index)` / `MoveToSource(index)` — move one option across and
  emit `Select`; both report whether anything changed.
- `CanMoveToTarget()` / `CanMoveToSource()` — whether the highlighted cursors
  can move.

The component exposes the `listbox` accessibility role and its selected values
as the accessible value.

Every element also accepts the [common properties](/guide/common-properties/).
