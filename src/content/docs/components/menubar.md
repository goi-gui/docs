---
title: "Menubar"
---

A row of menu titles across the top of a page. Each title opens a [Menu](/components/menu/)
panel under the bar.

[All components](/components/)

<p align="center">
  <img src="/img/components/menubar-light.png" alt="Menubar in light mode" style="max-width:45%; height:auto; margin:0 1%;" />
  <img src="/img/components/menubar-dark.png" alt="Menubar in dark mode" style="max-width:45%; height:auto; margin:0 1%;" />
</p>

## In a .goi file

```goi
Menubar {
	MenuButton {
		label: "File"

		$menu {
			Menu {
				MenuItem {
					label: "New"
					leadingIcon: add
				}
				MenuItem {
					label: "Open…"
					leadingIcon: folder_open
				}
			}
		}
	}

	MenuButton {
		label: "Edit"

		$menu {
			Menu {
				MenuItem {
					label: "Copy"
				}
			}
		}
	}
}
```

## Behaviour

The bar is 40dp tall, fills its width and lays its titles out like a [Row](/components/row/).
A press on a title opens its panel; a second press closes it, and opening
another title closes the first. A press outside the menu, or Escape, closes it
too. Picking a `MenuItem` fires its click and closes the menu it came from. A
row with a `$menu` submenu opens its branch on hover or press instead; picking a
nested item closes the whole bar menu.

The panel hangs under its title, lined up with the title's left edge. It flips
above the bar when it would run off the bottom of the window, and slides in
from the side edges, so a long menu near a corner stays on screen.

A title is a `MenuButton`. It can also sit outside a bar on its own, where it is
a dropdown button:

```goi
MenuButton {
	label: "Actions"

	$menu {
		Menu {
			MenuItem {
				label: "Rename"
			}
		}
	}
}
```

## Properties

`Menubar` accepts the layout properties of a [Row](/components/row/):
`spacing`, `gap`, `crossAxisAlign` and `mainAxisAlign`. Its titles stretch to
the bar's height, and the bar fills the width it is given.

| Property | Type | Notes |
|---|---|---|
| `label` | string | the title's text |
| `open` | bool | whether the panel is showing; `false` by default |
| `disabled` | bool | mutes the title and stops it from opening |

Every element also accepts the [common properties](/guide/common-properties/).

## Slots

| Slot | Holds |
|---|---|
| `$menu` | the panel, usually a `Menu` |

## From Go

```go
file := w.MustByID[*ui.MenuButton]("file")
file.Open.Set(true)
file.OnClick(func(ui.ClickEvent) {
	log.Print("file menu: ", file.Open.Get())
})
```
