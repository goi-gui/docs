---
title: "Table"
---

A sortable data grid: `TableColumn` children declare the columns, `TableRow`
children hold one `TableCell` per column. A cell's children are what a reader
sees, so it can hold a `Text`, a `Chip`, an icon-bearing row or any other
component; its `value` is the key sorting reads, kept as the text it was
written as (a string, a number or a bool). The header sorts on click,
`selectable` lets a click pick rows, and Go can do both through the same API.

[All components](/components/)

<p align="center">
  <strong>outlined</strong><br />
  <img src="/img/components/table-outlined-light.png" alt="Table outlined in light mode" style="max-width:45%; height:auto; margin:0 1%;" />
  <img src="/img/components/table-outlined-dark.png" alt="Table outlined in dark mode" style="max-width:45%; height:auto; margin:0 1%;" />
</p>

<p align="center">
  <strong>filled</strong><br />
  <img src="/img/components/table-filled-light.png" alt="Table filled in light mode" style="max-width:45%; height:auto; margin:0 1%;" />
  <img src="/img/components/table-filled-dark.png" alt="Table filled in dark mode" style="max-width:45%; height:auto; margin:0 1%;" />
</p>

<p align="center">
  <strong>plain</strong><br />
  <img src="/img/components/table-plain-light.png" alt="Table plain in light mode" style="max-width:45%; height:auto; margin:0 1%;" />
  <img src="/img/components/table-plain-dark.png" alt="Table plain in dark mode" style="max-width:45%; height:auto; margin:0 1%;" />
</p>

## In a `.goi` file

```goi
Table {
	id:         people
	width:      100%
	striped:    true
	selectable: single

	TableColumn {
		columnKey:      "name"
		label:    "Name"
		width:    200
		sortable: true
	}

	TableColumn {
		columnKey:      "role"
		label:    "Role"
		sortable: true
	}

	TableColumn {
		columnKey:      "age"
		label:    "Age"
		width:    80
		align:    end
		numeric:  true
		sortable: true
	}

	TableRow {
		TableCell {
			value: "Kaan"

			Text {
				text: "Kaan"
			}
		}

		TableCell {
			value: "Engineer"

			Text {
				text: "Engineer"
			}
		}

		TableCell {
			value: "31"

			Text {
				text: "31"
			}
		}
	}

	TableRow {
		TableCell {
			value: "Ada"

			Text {
				text: "Ada"
			}
		}

		TableCell {
			value: "Mathematician"

			Text {
				text: "Mathematician"
			}
		}

		TableCell {
			value: "36"

			Text {
				text: "36"
			}
		}
	}
}
```

Rows that come from Go are built by a `for` loop over a store slice. Declare
the slice, and let the loop build one row per item:

```goi
store App {
	people []person
}

type person struct {
	name string
	role string
	age  int
}

Window {
	Table {
		id: people

		TableColumn {
			columnKey:      "name"
			label:    "Name"
			sortable: true
		}

		TableColumn {
			columnKey:   "role"
			label: "Role"
		}

		TableColumn {
			columnKey:     "age"
			label:   "Age"
			width:   80
			numeric: true
		}

		for i, p := range store.App.people {
			TableRow {
				TableCell {
					value: p.name

					Text {
						text: p.name
					}
				}

				TableCell {
					value: p.role

					Text {
						text: p.role
					}
				}

				TableCell {
					value: formatf("%d", p.age)
					align: end

					Text {
						text: formatf("%d", p.age)
					}
				}
			}
		}
	}
}
```

Go fills it with `w.Store("App").SetData("people", rows)`; the table rebuilds its rows.

## Columns

A column with a `width` keeps it; a percentage (`width: 25%`) takes that share
of the table's content width, and a column without one shares the leftover
space, never below 80dp. The last flexible column absorbs the rounding so the
row always fills the table. In the `outlined` and `filled` variants a 1dp rule
separates the columns; `plain` keeps its open look.

`align` places the header and every cell in the column (`start`, `center`,
`end`), and a cell may override it. `numeric: true` right-aligns by default and
sorts by the number inside the text, so `"1,200"` and `"12 items"` order
correctly.

`icon` draws a Material Symbols glyph before the header label, as one aligned
pair; a column with an icon and no label draws the glyph alone.

`columnKey` names the column for Go: `table.SortBy("age", false)` needs no index.
`sortable: true` makes the header clickable and gives it a pointer cursor and an
arrow, which points up for ascending and down for descending.

## Resizing columns

`resizable: true` turns every column's right border into a horizontal drag
handle. The pointer becomes a horizontal resize cursor over it; dragging sets
that column's width in pixels and the rest of the table reflows. A percentage
width becomes a fixed pixel width after the first drag, and survives a hot
reload. A table without a header resizes from the first row's cell borders. The
scrollbar keeps its own area.

Rows size themselves from their tallest cell content; they are not drag
targets. `rowHeight` is the minimum (48 by default), and a row's own `height`
overrides that floor, so a larger cell still grows the row. Set `rowHeight: 0`
to let the content alone decide the height.

## Scrolling

`scroll: true` makes a table with a fixed height or a narrower frame usable: the
rows run under the bottom edge and the columns past the right edge, and a wheel,
a drag or the scrollbar moves them. Both directions work at once, so a wide
table keeps its column widths instead of squeezing them to fit.

The stripes, the row separators and the column rules belong to the content:
they move with the rows and columns and are clipped to the table's frame, while
the outer border stays put.

```goi
Table {
	width:        100%
	height:       window.height / 2
	scroll:       true
	stickyHeader: true
	striped:      true
}
```

`stickyHeader: true` freezes the header at the top: the column labels stay in
place while the rows pass underneath them, and the rows are clipped below the
band so no text shows through it. The header still moves sideways with its
columns. It needs `showHeader: true` (the default) and `scroll: true`; without
one of those it does nothing.

### Windowed rows

A table with a large data list can set `virtual: auto` to build only the rows
in view. `RowCount()` then counts the whole data list, `RowIndex(row)` is the
row's data index, and `SelectedRows`, `SetSelectedRows`, `ToggleRow` and
`selectedRow` keep working in data indices as the window moves. Stripes and the
selected band follow that index too.

A windowed table keeps the store's order: sorting the built window alone would
scramble the list. Sort the store and let `SetData` rebuild the rows; the header
still shows the arrow for `sortColumn`. `SetCellValue` and `CellValue` only
reach a row that is currently built. See [Long lists](/guide/scrolling/#long-lists).

## Sorting

Clicking a sortable header sorts ascending; clicking it again reverses. The
order is stable, so equal values keep declaration order. Sorting reorders the
rows only — no other layout changes — and a selection keeps its meaning, because
selection counts the rows as they are shown. A table with `virtual: auto`
keeps its rows in store order and leaves sorting to the store, as described
above.

## Selection

`selectable` decides what a press on a row does:

- `none` (default) makes cells inert: no press, no selection and no pointer
  cursor. A sortable header still sorts.
- `single` keeps at most one row. Clicking another row moves the selection;
  clicking the selected row again drops it.
- `multiple` toggles each row, so a click adds it and a second click removes it.
  In this mode the rows' own `selected` flags are the state, and a design can
  seed it directly:

  ```goi
  TableRow {
 	selected: true

 	TableCell {
		value: "Kaan"

		Text {
			text: "Kaan"
		}
 	}

 	TableCell {
		value: "Engineer"

		Text {
			text: "Engineer"
		}
 	}
  }
  ```

Indices are display indices, so a selection stays on the row the reader sees
after a sort. The `OnSelect` event reports the row that was toggled.

## Filtering and grouping

`filter` narrows the visible rows without rebuilding them: every whitespace-
separated word of the query has to appear in the row's cell values,
case-insensitively. Go can set it with `table.SetFilter(query)`; the selection
and sort indexes follow the rows that remain.

`groupBy` names a column key and inserts a header band above each run of rows
with the same value in that column. Rows are kept contiguous by group and the
active sort still decides the order inside a group. `table.GroupBy("role")`
sets it from Go, and `table.GroupBy("")` clears it.

```go
people.SetFilter("engineer")
people.GroupBy("role")
```

## Moving and freezing columns

`table.MoveColumn(from, to)` reorders a column and the matching cell in every
row; `MoveColumnByKey("age", 0)` finds it by its `columnKey`. The sorted column
follows its column, and sort indexes remain display indexes.

```go
people.MoveColumnByKey("age", 0)
```

`frozenColumns: 1` keeps the leading columns in place while the rest of a wide
table scrolls horizontally. The header and each row inside that strip stay at
the leading edge, with the stripes and selection band repainted behind them;
clicks and header sorts land on the frozen cells. In a right-to-left window the
strip sits on the trailing edge.

## Editing cells

A `TableCell` with `editable: true` opens an inline editor on a click. The
first `Text` child is what the editor commits into, the `value` becomes the
sort key, and Enter or leaving the cell commits; Escape discards the edit. The
table reports the committed value with `OnCellEdit`, using display indexes
after filtering, sorting and column moves:

```go
people.OnCellEdit(func(e ui.CellEditEvent) {
	store.SaveCell(e.Row, e.Column, e.Value)
})
```

Passing a cell to `SetCellValue(row, column, value)` still edits it
programmatically without opening the editor.

## From Go

```go
table := w.MustByID[*ui.Table]("people")

table.OnSort(func(s ui.SortOrder) {
	// s.Column, s.Key, s.Ascending
})
table.OnSelect(func(row int) {
	// the row that was toggled; read the set with SelectedRows
})

table.SortBy("age", false)        // by a column key
table.Sort(2, true)               // by index
table.SetSelectedRow(0)           // one row; -1 clears
table.SetSelectedRows(0, 2)       // multiple mode keeps both, single keeps the last
table.SelectedRows()              // []int of selected display indices
table.ToggleRow(1)                // what a click does, mode included
table.SetCellValue(1, 0, "Grace") // row, column, value
table.CellValue(1, 0)             // the value sorting reads
table.RowCount()                  // rows in the data
```

`SetCellValue` sets the cell's `value` and, when its content is a `Text`, the
text as well, which is useful for an inline edit; changing the store data and
rebuilding the loop is the usual way to replace every row.

## Properties

| Property | Type | Notes |
|---|---|---|
| `variant` | enum | `outlined` (default), `filled`, `plain`; `plain` draws no surface or border |
| `striped` | bool | alternate row tint; off by default |
| `showHeader` | bool | `true` by default |
| `stickyHeader` | bool | freeze the header while the rows scroll under it; needs `scroll: true`, see [Scrolling](#scrolling) |
| `rowHeight` | number | minimum row height in dp; 48 by default, and content taller than it grows the row |
| `headerHeight` | number | header height in dp; 40 by default |
| `resizable` | bool | drag a column's right border to change its width; off by default |
| `sortColumn` | number | sorted column index, `-1` (default) for declaration order |
| `sortAscending` | bool | `true` by default |
| `selectable` | enum | `none` (default), `single`, `multiple`; see [Selection](#selection) |
| `selectedRow` | number | selected row index, `-1` (default) for none; seeds single mode |
| `selectionColor` | color | the band under selected rows; defaults to `secondaryContainer` |
| `filter` | string | show rows whose values contain every word of the query; Go's `SetFilter` sets it |
| `groupBy` | string | column key to group rows by, with a header band for each group; Go's `GroupBy` sets it |
| `frozenColumns` | number | keep this many leading columns fixed while the rest scroll sideways |

### `TableColumn`

| Property | Type | Notes |
|---|---|---|
| `label` | string | header text |
| `icon` | string | Material Symbols glyph drawn before the label; alone when there is no label |
| `filledIcon` | bool | draws the column glyph in the filled instance; `false` (default) is outlined |
| `columnKey` | string | name Go sorts by |
| `width` | number | fixed width in dp, or a percentage of the table's content width (`25%`); omit to share the leftover space |
| `align` | enum | `start`, `center`, `end` |
| `numeric` | bool | right-align by default and sort by number |
| `sortable` | bool | clickable header with an arrow |

### `TableRow`

| Property | Type | Notes |
|---|---|---|
| `selected` | bool | this row's selection flag; in `multiple` mode it is the state a design can seed |
| `disabled` | bool | dims the row's text |
| `expanded` | bool | parent rows in a `TreeTable` start collapsed unless this is `true`; unused by `Table` |
| `background` | colour | the row's own fill, drawn over the table's stripes and selection band |

A row's height follows its tallest cell; `rowHeight` and a row `height` are
floors, not fixed bands.

A row's `background` is the common colour property, but it is worth naming here
because a table paints its own bands underneath: a row that sets it keeps that
colour whether the table is `striped`, the row is `selected`, or both. A colour
role or a gradient both work, so a highlighted row does not need a wrapper
`Rectangle`:

```goi
TableRow {
	background: theme.secondaryContainer

	TableCell {
		value: "Build passed"

		Text {
			text: "Build passed"
		}
	}
}
```

### `TableCell`

A cell takes children: whatever it holds is what the row shows, laid out as one
run inside the cell's 16dp inset and aligned by the cell's `align` or the
column's. The usual child is a single `Text`, but a `Chip`, a `Switch` or a small
`Row` works the same way.

| Property | Type | Notes |
|---|---|---|
| `value` | string, number or bool | the sort key; a number sorts by magnitude, text by its letters |
| `icon` | string | optional Material Symbols glyph drawn before the children |
| `filledIcon` | bool | draws the cell glyph in the filled instance; `false` (default) is outlined |
| `align` | enum | overrides the column's alignment for the cell's content |
| `editable` | bool | click opens an inline editor; committing emits `CellEdit` from Go |

`value` is what `sortColumn`, `Table.Sort` and `SortBy` compare, so a column of
formatted dates can still sort by ISO text:

```goi
TableCell {
	value: "2026-11-08"

	Text {
		text: "8 Nov 2026"
	}
}
```

`value` takes any simple literal: `"Kaan"`, `42`, `7.5` or `true`. Two numeric
values compare as numbers whether or not the column says `numeric`, so `9` sorts
before `42`; anything else compares as text. A column marked `numeric` still
parses the number out of a string, so `"1,200"` orders as 1200.

Every element also accepts the [common properties](/guide/common-properties/).
