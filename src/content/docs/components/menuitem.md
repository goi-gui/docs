---
title: "MenuItem"
---

One row in a menu.

[All components](/components/)

<p align="center">
  <img src="/img/components/menuitem-light.png" alt="MenuItem in light mode" style="max-width:45%; height:auto; margin:0 1%;" />
  <img src="/img/components/menuitem-dark.png" alt="MenuItem in dark mode" style="max-width:45%; height:auto; margin:0 1%;" />
</p>

## In a `.goi` file

```goi
MenuItem {
	label: "Cut"
	leadingIcon:  content_cut
}

MenuItem {
	label:    "Delete"
	leadingIcon:     delete
	disabled: true
}

MenuItem {
	label: "Export"

	$menu {
		Menu {
			MenuItem { label: "PDF" }
			MenuItem { label: "SVG" }
		}
	}
}
```

## Properties

| Property | Type | Notes |
|---|---|---|
| `label` | string | the main text |
| `leadingIcon` | string | leading Material Symbols ligature |
| `trailingIcon` | string | trailing Material Symbols ligature |
| `filledIcon` | bool | draws every icon of the element in the filled Material Symbols instance; `false` (default) keeps the outlined one |
| `filledLeadingIcon` | bool | fills only the leading icon; `filledIcon` fills both slots |
| `filledTrailingIcon` | bool | fills only the trailing icon; `filledIcon` fills both slots |
| `disabled` | bool | dims the element and blocks input |
| `selected` | bool | active/selection state |
| `open` | bool | whether the `$menu` submenu is showing; `false` by default |

## Slots

| Slot | Holds |
|---|---|
| `$menu` | the submenu, usually a `Menu`; a row with a `$menu` shows a trailing chevron |

## From Go

```go
item := w.MustByID[*ui.MenuItem]("cut")
item.OnClick(func(ui.ClickEvent) {
	cut()
	w.MustByID[*ui.Menu]("menu").SetVisible(false)
})
```

## Submenus

A `MenuItem` with a `$menu` slot opens its panel beside the row instead of
firing a click. Hovering the row opens it and closes a sibling branch; on a
touch screen a press opens it. The panel flips to the other side (left in a
left-to-right window) when it would leave the right edge, and stays inside the
window vertically. Picking an item in the submenu fires that item's click and
closes the whole menu, including the parent branches; a press outside or Escape
closes them too.

The header row paints a trailing `chevron_right` in place of `trailingIcon`
while a `$menu` is declared. Screen readers read the row as a `menuitem` whose
expanded state follows `open`.

Every element also accepts the [common properties](/guide/common-properties/).
