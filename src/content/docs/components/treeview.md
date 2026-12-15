---
title: "TreeView"
---

A vertical group of `TreeItem`s, for a file tree, a category list or a nested menu.

[All components](/components/)

<p align="center">
  <img src="/img/components/treeview-light.png" alt="TreeView in light mode" style="max-width:45%; height:auto; margin:0 1%;" />
  <img src="/img/components/treeview-dark.png" alt="TreeView in dark mode" style="max-width:45%; height:auto; margin:0 1%;" />
</p>

## In a .goi file

```goi
TreeView {
	TreeItem {
		label:    "Documents"
		expanded: true
		leadingIcon: folder

		TreeItem {
			label: "Report.pdf"
		}
		TreeItem {
			label: "Photo.png"
		}
	}

	TreeItem {
		label: "Music"
	}
}
```

## Behaviour

A tree lays its items out like a `Column`: one after another, with its spacing,
and each row stretched to the tree's width by default. Items nest as deep as the
design needs: an item with children draws an arrow, and its nested `TreeItem`s
appear under its header, indented by one 24dp level per depth.

A closed item keeps its header and hides its whole subtree: the nested rows take
no room and paint nothing, and the rows after it move up. Opening it gives the
room back. Nesting is what makes a row a parent, so an item with no `TreeItem`
children has no arrow.

The tree hugs its content when it has no height of its own; give it a height (or
`flex: 1`) inside a scroll container when the list is long.

## Properties

`TreeView` accepts the layout properties of a [Column](/components/column/):
`spacing`, `gap`, `crossAxisAlign` and `mainAxisAlign`. Its default
`crossAxisAlign` is `stretch`, so every row lines up at both edges.

Every element also accepts the [common properties](/guide/common-properties/).
