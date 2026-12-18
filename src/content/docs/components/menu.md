---
title: "Menu"
---

A popup list of `MenuItem`s.

[All components](/components/)

<div class="goi-demo" style="height: 192px">
  <iframe src="/wasm/components/index.html?component=menu" title="Menu live example" loading="lazy"></iframe>
</div>

## In a `.goi` file

```goi
Menu {
	MenuItem {
		label: "Cut"
		leadingIcon:  content_cut
	}

	MenuItem {
		label: "Copy"
		leadingIcon:  content_copy
	}

	MenuItem {
		label: "Paste"
		leadingIcon:  content_paste
	}
}
```

## Properties

This is a container: `spacing` and its alias `gap`, `crossAxisAlign` and `mainAxisAlign` are the shared container properties described on [Common properties](/guide/common-properties/#containers-and-spacing). Rows stretch across the menu by default, so a selected row highlights the full width; `crossAxisAlign` overrides that.

## In a bar or at the pointer

A `Menu` is also the panel a [Menubar](/components/menubar/) and a
[ContextMenu](/components/contextmenu/) open: write it in their `$menu` slot. A
`MenuItem` may hold its own `$menu` slot for a nested submenu; see
[MenuItem](/components/menuitem/#submenus).

## From Go

```go
menu := w.MustByID[*ui.Menu]("menu")
menu.SetVisible(!menu.Visible())
```

Every element also accepts the [common properties](/guide/common-properties/).
