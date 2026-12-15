---
title: "TreeTable"
---

A hierarchical data grid. `TableColumn` children declare the columns, and
`TableRow` children hold one `TableCell` per column, exactly like
[Table](/components/table/). A `TableRow` may also contain child `TableRow`
nodes; each parent row draws an expand/collapse chevron in its first cell and
hides its child rows while `expanded` is false.

[All components](/components/)

<p align="center">
  <img src="/img/components/treetable-light.png" alt="TreeTable in light mode" style="max-width:45%; height:auto; margin:0 1%;" />
  <img src="/img/components/treetable-dark.png" alt="TreeTable in dark mode" style="max-width:45%; height:auto; margin:0 1%;" />
</p>

## In a `.goi` file

```goi
TreeTable {
	id:         files
	width:      100%
	selectable: single
	striped:    true

	TableColumn {
		label: "Name"
		width: 240
	}

	TableColumn {
		label: "Kind"
	}

	TableColumn {
		label: "Size"
		width: 90
		align: end
		numeric: true
	}

	TableRow {
		id:       docsRow
		expanded: true

		TableCell {
			value: "Documents"

			Text {
				text: "Documents"
			}
		}

		TableCell {
			value: "Folder"

			Text {
				text: "Folder"
			}
		}

		TableCell {
			value: ""

			Text {
				text: "—"
			}
		}

		TableRow {
			TableCell {
				value: "report.pdf"

				Text {
					text: "report.pdf"
				}
			}

			TableCell {
				value: "PDF"

				Text {
					text: "PDF"
				}
			}

			TableCell {
				value: "1.2 MB"

				Text {
					text: "1.2 MB"
				}
			}
		}
	}

	TableRow {
		id:       downloadsRow
		expanded: false

		TableCell {
			value: "Downloads"

			Text {
				text: "Downloads"
			}
		}

		TableCell {
			value: "Folder"

			Text {
				text: "Folder"
			}
		}

		TableCell {
			value: ""

			Text {
				text: "—"
			}
		}

		TableRow {
			TableCell {
				value: "app.dmg"

				Text {
					text: "app.dmg"
				}
			}

			TableCell {
				value: "Disk image"

				Text {
					text: "Disk image"
				}
			}

			TableCell {
				value: "84 MB"

				Text {
					text: "84 MB"
				}
			}
		}
	}
}
```

Each nesting level indents the first cell by 24dp and reserves a 24dp chevron
slot, so labels line up within one depth. Clicking the chevron toggles the row
and emits `OnToggle(expanded)`; child rows collapse out of layout, so rows below
move up. A row with `selectable: single` or `multiple` selects when clicked
outside the chevron, emits `OnSelect` with the visible flattened row index
(0-based, depth-first), and paints the selected band. Selection is stored on the
row, so collapsing and expanding rows above a selected child does not move the
selection to another row.

Cells are ordinary [TableCell](/components/table/#tablecell) nodes: their
children are what the reader sees, and `value` is their machine-readable text.
Column widths follow the same rules as `Table`: a fixed number, a percentage of
the table's content width, or the leftover space shared equally; `align` and
`numeric` align cells and headers, including the first column's tree indent. Use
`scroll: true` with a fixed height for a long tree; `stickyHeader: true` keeps
the column headers above the scrolling rows. In a right-to-left window columns,
indentation, chevrons and cell alignment mirror together.

## Properties

| Property | Type | Default | Notes |
|---|---|---|---|
| `variant` | enum | `outlined` | `outlined`, `filled` or `plain`; `plain` draws no surface or border |
| `striped` | bool | `false` | alternate row tint |
| `showHeader` | bool | `true` | show the `TableColumn` header band |
| `stickyHeader` | bool | `false` | freeze the column header while rows scroll; needs `scroll: true` |
| `rowHeight` | number | `48` | minimum row height in dp; content taller than it grows the row |
| `headerHeight` | number | `40` | header height in dp |
| `selectable` | enum | `none` | `none`, `single` or `multiple` |
| `selectedRow` | number | `-1` | visible row index to select initially; row selection then follows the selected row itself |

`TableColumn`, `TableRow` and `TableCell` take the same properties as in
[Table](/components/table/#properties). On a `TableRow`, `expanded` (default
`false`) opens or closes its child rows, `selected` carries a row's selection
flag, and `disabled` dims the row.

## From Go

```go
files := w.MustByID[*ui.TreeTable]("files")

// Flattened visible rows, depth-first, with depth and display index.
for _, info := range files.Rows() {
	row := info.Row
	_ = info.Depth
	if row.Expanded.Get() {
		// a parent row
	}
}

// Expand or collapse a row programmatically.
row := w.MustByID[*ui.TableRow]("downloadsRow")
if files.ToggleExpanded(row) {
	// rows below are laid out again on the next frame
}

// Selection follows the same API as Table.
files.OnSelect(func(index int) {
	sel := files.SelectedIndex()
	_ = sel
})
files.OnToggle(func(expanded bool) {
	_ = expanded
})
files.SetSelectedRows(0, 2) // multiple mode only keeps both
```

Helpful methods: `TreeColumns()`, `TreeRoots()`, `Rows()`, `RowIndex(row)`,
`RowDepth(row)`, `ToggleExpanded(row)`, `SelectedRows()`, `SelectedIndex()`,
`SetSelectedRow(i)`, `SetSelectedRows(indexes...)`, `ToggleRow(i)` and
`SelectableMode()`. `TableRow.TreeChildRows()` and
`TableRow.HasTreeChildren()` expose the row tree, and `TreeCellLead(cell)`
reports the extra leading space a first-column cell reserves.

Every element also accepts the [common properties](/guide/common-properties/).
