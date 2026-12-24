---
title: "Kbd"
---

A keyboard shortcut drawn as separate keycaps.

[All components](/components/)

<div class="goi-demo" style="height: 140px">
  <iframe src="/wasm/components/index.html?component=kbd" title="Kbd live example" loading="lazy"></iframe>
</div>

## In a `.goi` file

```goi
Kbd {
	keys: "CTRL+ALT+DELETE"
}

Kbd {
	keys: "COMMAND+OPTION+SHIFT+TAB"
}
```

## Properties

| Property | Type | Notes |
|---|---|---|
| `keys` | string | the shortcut; `+` separates one keycap from the next |

Each key is drawn as its own rounded keycap, with a small gap between them and
no `+` written between the keys. Spaces around `+` are ignored. To show the plus
key itself, write `PLUS` (`CTRL+PLUS`) or escape it as `\+` in a string that
contains a literal backslash (`"CTRL+\\+"` in `.goi`).

Known key names are drawn as symbols instead of text:

| Key names | Symbol |
|---|---|
| `command`, `cmd`, `meta`, `super`, `⌘` | Command |
| `option`, `opt`, `alt`, `⌥` | Option / Alt |
| `control`, `ctrl`, `⌃` | Control |
| `shift`, `⇧` | Shift |
| `tab`, `⇥` | Tab |
| `enter`, `return`, `⏎` | Return |
| `backspace`, `⌫` | Backspace |
| `capslock`, `caps lock`, `⇪` | Caps Lock |
| `space`, `spacebar`, `␣` | Space |
| `windows`, `win`, `⊞` | Windows |

Hovering a key drawn as a symbol shows a tooltip with the key's readable name
(`Command`, `Option`, `Tab`, …). Keys drawn as text have no tooltip because
their label is already visible.

## From Go

```go
kbd := w.MustByID[*ui.Kbd]("shortcut")
kbd.Keys.Set("COMMAND+S")
```

Every element also accepts the [common properties](/guide/common-properties/).
