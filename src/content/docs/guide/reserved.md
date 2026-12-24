---
title: "Reserved names"
sidebar:
  label: "Reserved names"
---

Some names in a `.goi` file are not declared anywhere: the framework supplies
them, and a design reads them without any setup. `app` and `window` are the two
that describe the running program — the resolved theme and the client area — so
a design can follow the scheme and the window size instead of hard-coding them.

```goi
Text {
	text: app.dark ? "Dark" : "Light"
}

Rectangle {
	width:      max(120, min(window.width / 3, 480))
	height:     2
	background: app.dark ? primary : secondary
}
```

## `app` — the scheme and the platform

| Member | Type | Reads |
|---|---|---|
| `app.theme` | string | the resolved scheme's name: `light`, `dark`, or a name the app defined with `Window.DefineTheme` |
| `app.mode` | `light` / `dark` / `unknown` | the resolved scheme's mood, usable where an enum or a colour role is expected |
| `app.systemMode` | `light` / `dark` / `unknown` | the desktop's own preference, independent of the theme the app picked |
| `app.dark` | bool | `true` when the resolved scheme is dark |
| `app.language` | string | the active language: `SetLanguage`'s code, or the desktop's when none was set |
| `app.systemLanguage` | string | the desktop's language as an ISO 639-1 code: `tr`, `en`, `de`; empty when the platform does not report one |
| `app.os` | string | `runtime.GOOS`: `linux`, `darwin`, `windows`, `freebsd` |
| `app.statusBarHeight` | number | the status bar's height in logical pixels; `0` without one |
| `app.navigationBarHeight` | number | the navigation bar's height in logical pixels; `0` without one |
| `app.safeAreaLeft` | number | the display cutout on the left edge in logical pixels, for a phone held sideways |
| `app.safeAreaRight` | number | the display cutout on the right edge in logical pixels |
| `app.keyboardHeight` | number | how much of the window the on-screen keyboard takes, eased with the design |
| `app.textScale` | number | the phone's font-size setting: `1` when it has none, `1.3` for the third larger step |
| `app.reduceMotion` | bool | `true` when reduced motion is on: the app's switch, or the platform's remove-animations setting |

- `app.mode` is the string form of the scheme's mood, so it feeds any string
  property; `app.theme` is the scheme's own name. A design follows the desktop's
  preference with `theme: app.systemMode`, which names the built-in scheme it
  reports rather than whatever the app chose.
- `app.mode` is the *mood* rather than the name. A custom dark theme registered
  as `"midnight"` reads `app.theme == "midnight"` and `app.mode == "dark"`, so
  `app.mode == "dark"` keeps working when the app renames its scheme.
- `app.dark` is the bool for conditions; `if app.dark { … }` and
  `switch app.mode { case "dark": … }` say the same thing.
- `app.systemMode` is `unknown` when the platform does not report a preference.
  On Linux a missing colour-scheme preference falls back to the GTK theme name,
  so a light or dark theme still reads correctly; `app.dark` follows the
  resolved theme rather than the desktop.
- All five theme members re-resolve when the app changes the theme, so a value
  that uses them updates on the next frame with no reload.
- `app.systemLanguage` is read at startup and again when the desktop reports a
  locale change. It is the language, not the region: `tr-TR` reads `tr`.
- `app.os` is fixed for the life of the process; use it for the one or two
  places where a platform genuinely differs, not to fork a whole design.
- `app.statusBarHeight` and `app.navigationBarHeight` are the system bars a phone
  draws over the window. A phone app is edge-to-edge: the design paints under the
  bars, so a design that would rather not pads with them

  ```goi
  Column {
  	paddingTop:    app.statusBarHeight
  	paddingBottom: app.navigationBarHeight
  }
  ```

  Both are logical pixels already, so they compare and add like `padding`. A
  desktop window has no bars over it and reads `0`, which makes the same design
  work everywhere. The values arrive with the first insets the phone reports, so
  a design that pads may see one frame without the padding on startup. The
  status bar height includes a display cutout. The bars' icons pick light or dark
  by what the design draws behind them; `barIcons` on `Window` overrides that.
- `app.safeAreaLeft` and `app.safeAreaRight` are the display cutout on the sides,
  which only shows when a phone is held sideways. They are `0` in portrait and on
  a desktop, so a design can always pad with them:

  ```goi
  Column {
  	paddingLeft:  app.safeAreaLeft
  	paddingRight: app.safeAreaRight
  }
  ```
- `app.keyboardHeight` is what the keyboard takes at the bottom right now, eased
  with the layout, so a design can hide a bottom bar while typing:
  `visible: app.keyboardHeight == 0`. It is `0` on a desktop and while the
  keyboard is closed.
- `app.reduceMotion` mirrors `App.SetReducedMotion`. It is `true` when the app
  asked for reduced motion or the platform reports it; see
  [Accessibility](/guide/accessibility/#reduced-motion).
- `app.textScale` is the phone's font-size setting — the accessibility slider in
  Android's display settings. A design that wants to follow it multiplies its
  type:

  ```goi
  Text {
  	text:     "Inbox"
  	fontSize: 24 * app.textScale
  }
  ```

  The framework's own text keeps the sizes the design gave it, so a card does not
  grow a title without the design asking. A desktop reads `1`, which leaves the
  multiplication alone.

## `window` — the client area

| Member | Type | Reads |
|---|---|---|
| `window.width` | number | the logical client width, updated on every resize |
| `window.height` | number | the logical client height, updated on every resize |
| `window.minimized` | bool | whether the window is minimized, as the platform reports it |
| `window.minimizable` | bool | whether the framework may minimize the window |
| `window.maximized` | bool | whether the window is maximized, as the platform reports it |
| `window.maximizable` | bool | whether the framework may maximize the window |
| `window.resizable` | bool | whether the user may resize the window |
| `window.fullscreen` | bool | whether the window fills the display |

The two sizes are in logical (density-independent) pixels, the same unit as
`width`, `padding` and `fontSize`, so no scale factor is needed. They are the
client area, not the outer frame: the title bar and the window border are not
included.

The state members are reported by the platform, so they follow the user's own
actions, not only what the design asked for:

```goi
store App {
	ToggleMaximize func()
}

Button {
	label:   window.maximized ? "Restore" : "Maximize"
	onClick: store.App.ToggleMaximize
}
```

Reach for them when a layout has to react to size rather than to a breakpoint:

```goi
Rectangle {
	// A third of the window, but never below 120 or above 480.
	width: max(120, min(window.width / 3, 480))
}
```

For the ordinary responsive case, the `responsive` modifier is the better tool: it
re-lays out only when a breakpoint is crossed, while an expression re-evaluates
every frame.

```goi
Text {
	width: responsive {
		base: 280
		md: 420
		lg: 560
	}
}
```

## `router` — the window's Router

A window has one Router, and setup code reaches it without an id:

| Action | Effect |
|---|---|
| `router.push(path)` | records history and shows the path |
| `router.replace(path)` | overwrites the current history entry |
| `router.replaceAll(path)` | clears the whole stack and starts at the path |
| `router.back()` / `router.forward()` | walks the history; `back` keeps the page it left for `forward`, and both are usable as `onClick: router.back` |
| `router.reset(path)` | starts a fresh history at the path, like `replaceAll` |
| `router.openURL(url)` | routes a link the app received |
| `router.param(name)` | returns the active Route's captured `:name` value, or `""` (also a property value) |
| `router.query(name)` | returns the current location's query value, or `""` (also a property value) |

A path-taking action is an inline call, `onClick: func() { router.push("/x") }`;
`back` and `forward` can be passed directly. `goipls` completes the `router`
handle and its actions and shows their hover documentation in setup blocks and
inline handlers. Naming an element `router` shadows the handle; prefer another
id.

## The other reserved names

Five more names are supplied by the framework rather than declared. They are
covered on their own pages; this table is just where they fit:

| Name | Supplied by | Page |
|---|---|---|
| `store.App.Name` | `Store.SetData` and `Store.SetHandler`, read from the `store` block | [Store](/guide/store/) |
| `props.Name` | the instance of a fragment, read from the fragment's `props` block | [Fragments](/guide/fragments/) |
| `id.prop` | another element's property, by the `id` it declares | [Ids and instances](/guide/fragments/#ids-and-instances) |

### Event payloads

An event's payload is the inline function's parameter, not a reserved value.
`func(value bool)` receives an `onToggle`, and `onScroll` gives `x`, `y`,
`maxX`, `maxY` and `byUser`. A named handler follows the same signature, so
`func(value bool)` can be passed as `onToggle` directly. See
[Events](/guide/events/#payload).

## `parent` — the box an element lives in

Inside an element's property, `parent` names the element that encloses it, so a
child can size itself against its parent without an id:

```goi
Column {
	size: 70
	background: red

	Icon { width: parent.width / 2 }
}
```

The step chains: `parent.parent.width` is the box above the parent. Only
`parent` may stand before the property. An id can start the walk instead, as
`card.parent.width`. A control block or a slot is not a step, so an element
inside an `if` has the same parent it would have without one. A parent whose
own width is a percentage is read after it resolves; a parent whose width is
auto has no fixed width to read.

A block condition belongs to no single element, so `parent` is a property value,
not something an `if` or `switch` condition can read.

From Go the same edge is `ui.Parent[T](node)` or `node.Parent()`; see
[Finding elements](/guide/finding-elements/#walking-up).

## Rules that apply to all of them

- A reserved name cannot be declared in `store`, so `store App { app string }` is
  an error.
- An unknown member is an error with a suggestion: `app.drak` points at
  `app.dark`, and `window.widht` at `window.width`.
- A reserved name is a value, not an element or a property name. Writing
  `app { }` as a child element makes it an ordinary element named `app`, which
  no component matches.
- The namespaces above work anywhere a value does: a property, a condition, a
  `switch` subject, a loop count, a `formatf` argument or a handler argument.
  `parent` is the exception: it needs the element whose property is being read,
  so a block condition cannot use it.
