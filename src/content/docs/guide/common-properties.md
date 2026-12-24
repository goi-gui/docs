---
title: "Common properties"
sidebar:
  label: "Common properties"
---

Every element shares one box: a size, spacing, a background, borders, corners,
a shadow, a cursor, a scroll view and the transform that turns or scales it.
These properties are not repeated on each component page. The page for a
component only lists the properties that component adds.

The same values are available from Go through setters such as `SetWidth`,
`SetPadding` and `SetBackground`, so a size or a colour decided at run time
needs no reload. A property that starts at "inherit" takes a pointer from Go:
`SetMarginTop(new(-10.0))` writes a negative margin — the decimal point makes
the untyped constant a `float64`, so `new` gives a `*float64` — and
`SetMarginTop(nil)` removes the override again.

## The box

A side that inherits (margin, padding, radius and border sides) is unset by
default; write `nil` to return it to the aggregate value. Negative numbers are
real values there, so `marginTop: -10` overlaps the box above instead of
counting as unset, and `marginLeft: parent.marginLeft` copies the parent's
override — or clears the child's when the parent has none.

`width`, `height`, `size` and the min/max limits also accept `nil`, which
returns them to their default: auto for a size, 0 for a minimum, no limit for a
maximum. `-1` keeps the same meaning there, so existing designs are unchanged.

| Property | Type | Notes |
|---|---|---|
| `id` | string | assigned by the builder; the handle Go looks up |
| `width, height` | number | declared size; `-1` (default) or `nil` means auto |
| `size` | number or percentage | both axes at once: `size: 32` is a 32 by 32 box, the same as `width: 32 height: 32`; `50%` follows the parent's width and height; `nil` returns both to auto |
| `minWidth, maxWidth` | number | bounds for the resolved width; `nil` returns to the default (0, or no maximum) |
| `minHeight, maxHeight` | number | bounds for the resolved height; `nil` returns to the default (0, or no maximum) |
| `margin` | number | outer spacing on all sides |
| `marginX`, `marginY` | number | left+right, top+bottom; `nil` follows `margin`. A negative value is a real margin |
| `marginTop`, `marginRight`, `marginBottom`, `marginLeft` | number | per-side override; `nil` follows `marginX`/`marginY`, then `margin`. A negative value pulls the box back |
| `padding` | number | inner spacing on all sides |
| `paddingX`, `paddingY` | number | left+right, top+bottom; `nil` follows `padding` |
| `paddingTop`, `paddingRight`, `paddingBottom`, `paddingLeft` | number | per-side override; `nil` follows its axis, then `padding` |
| `background` | color | theme role, `#RRGGBB`, or a gradient; on a component it replaces the built-in surface, on a selection control it fills the box behind the control |
| `borderColor`, `borderThickness` | color, number | outline around the box. `borderColor` alone recolours the outline the component already draws (an outlined button, card, chip or field); `borderThickness` draws the design's border instead, and `0` removes that outline. `nil` keeps the component's own outline. Both colour forms take `/ 0-100` alpha |
| `borderType` | enum | `solid` (default), `dashed` or `dotted`; a thickness without a colour restyles the outline a component already draws |
| `borderXThickness`, `borderYThickness` | number | left+right, top+bottom; `nil` follows `borderThickness` |
| `borderTopThickness`, `borderRightThickness`, `borderBottomThickness`, `borderLeftThickness` | number | per-side override; `nil` follows its axis, then `borderThickness` |
| `borderXColor`, `borderYColor` | color | left+right, top+bottom; unset follows `borderColor` |
| `borderTopColor`, `borderRightColor`, `borderBottomColor`, `borderLeftColor` | color | per-side override; unset follows its axis colour, then `borderColor` |
| `radius` | number | corner radius on all four corners |
| `radiusTop`, `radiusRight`, `radiusBottom`, `radiusLeft` | number | rounds both corners on that side; `nil` follows `radius` |
| `radiusTopLeft`, `radiusTopRight`, `radiusBottomRight`, `radiusBottomLeft` | number | rounds one corner; `nil` follows the side, then `radius` |
| `fontFamily` | string | a family installed on the machine, one the app registered with `LoadFont`, `LoadFontFamily` or `LoadVariableFont`, or built-in `Roboto`; inherited by children; see [Fonts](/guide/fonts/) |
| `shadow` | shadow | CSS-style shadow: the box everywhere, the glyphs on `Text`; see [Shadows](/guide/shadows/) |
| `key` | string, number or bool | names a row in a `for` loop, so a data fill keeps the same nodes for the same item; see [Keys](/guide/loops/#keys) |
| `visible` | bool | removes the element from layout, painting and hit-testing |
| `ripple` | bool | press feedback on any element. Unwritten keeps the host's default: a component that ripples (buttons, icon buttons, FABs, chips, tabs, switches, menu and list rows) keeps it, a plain element has none. `true` adds one to a box or a picture — the element takes the press even without an `onClick` handler — and `false` removes it from a button. The disc is clipped to the element's own shape, so it never spills past a pill or a card; a press on a child that is not itself a control counts as a press on the rippling element |
| `focusable` | bool | adds the element to the Tab order, like HTML's `tabIndex`. A control that is already keyboard-reachable (`Button`, `Slider`, `Chip`, `Checkbox`, `TextField`, …) stays focusable unless the design writes `false`; a plain element or a container such as `Column` takes focus only with `true`. A press inside a focusable element focuses it too. A child reads the result as `parent.state.focus`, which is how a group-focus look works without a store variable; see [Group focus](/guide/states/#group-focus) |
| `semanticsLabel` | string | the accessible name; overrides the label or text the kind uses. See [Accessibility](/guide/accessibility/) |
| `semanticsHint` | string | a short explanation of what the element does |
| `semanticsValue` | string | the value a reader announces, such as a score |
| `semanticsRole` | enum | overrides the role the kind would have; see [Accessibility](/guide/accessibility/) |
| `semanticsHidden` | bool | keeps the element and its subtree out of the semantic tree, for decoration |
| `flex` | number | share of the parent's leftover main-axis space |
| `alignSelf` | enum | `start`, `center`, `end`, `stretch`; overrides the parent's `crossAxisAlign` |
| `colSpan` | number | Grid child only: how many columns it occupies, 1 by default; the row skips cells already covered by earlier spans |
| `rowSpan` | number | Grid child only: how many rows it occupies, 1 by default; later rows skip its occupied cells |
| `scroll` | bool | scroll when content overflows the box. On by default for `Column`, `Row`, `Flex`, `Carousel` and `NavigationRail`; a vertical container without a height or `flex` hugs its content instead, unless a `Stack` or the `Window` gives it their box. `scroll: false` turns it off, `true` turns it on anywhere |
| `autoScroll` | bool | follow the end as content grows, which keeps a chat's newest row in view. The follow pauses when the reader scrolls away and resumes at the end |
| `virtual` | enum | `none` (default) or `auto`: build only the rows a scroll viewport shows. `auto` needs a direct `for` loop over data, and the loop rows should carry a `key`. See [Long lists](/guide/scrolling/#long-lists) |
| `opacity` | number | 0 to 1, or a percentage such as `50%`; fades the element and its subtree |
| `backdropBlur` | number or blur gradient | radius in dp of the blur applied to what is already painted behind the element, like CSS `backdrop-filter`, or a `linear-gradient`/`radial-gradient` of radii that fades the blur across the box; 0 (default) is no blur |
| `zIndex` | number | paint order among siblings; a higher value paints on top, layout is unaffected. It is the stronger claim: a modal overlay names one to stay above a page whose popover panel lifts its branch |
| `cursor` | enum | pointer shape, named the way CSS names it: `pointer`, `text`, `move`, `grab`, `not-allowed`, the resize arrows, `wait`, `none`, … |
| `pointerEvents` | enum | `auto` (default) or `none`; `none` lets the pointer pass through the element and its subtree, and a child can set `auto` to take presses again, like CSS |
| `rotate` | rotate | CSS `rotate`: `45deg`, `0.25turn`, `x 90deg`, `1 1 1 90deg`; turns the element and its subtree |
| `in`, `out` | effect | how the element enters and leaves when `visible` changes: `in: fade { duration: 200ms }`; see [Enter and exit](/guide/enter-exit/) |
| `flip` | duration | time the layout box takes to open or close around an `in`/`out`, and how long a keyed row slides to a slot a fill moved it to; `0ms` (default) changes the room in one frame and does not slide |
| `transition` | transition | properties that animate when their value changes, e.g. `width 500ms, background 1s`; see [Transitions](/guide/transitions/) |
| `scale` | scale | CSS `scale`: `2`, `50%`, `2 0.5`, `200% 50% 200%`; stretches the element and its subtree about its centre, and layout is unaffected — see [Scale](/guide/scale/) |
| `hideScrollbar` | bool | removes the scrollbar entirely |
| `autoHideScrollbar` | bool | `true` (default) shows the bar while the pointer hovers over the area on a mouse, or for two seconds after scrolling; a touch screen shows it on scroll instead of on hover; `false` keeps it up |
| `scrollbarWidth` | number | bar thickness in dp; 4 by default |
| `scrollbarColor` | color | bar colour; defaults to the theme's muted onSurfaceVariant |
| `scrollShadow` | bool | fades an edge when there is content scrolled away from it |
| `scrollShadowColor` | color | colour of that edge gradient; defaults to the scheme's shadow colour |
| `scrollSnapType` | enum | `none` (default), `mandatory` or `proximity`: snap the scroll to the children's snap points, always or only when the gesture ends near one |
| `scrollSnapAlign` | enum | `none` (default), `start`, `center` or `end`: the edge of this child that lines up with the frame |
| `scrollSnapStop` | enum | `normal` (default) lets a gesture pass several snap points; `stop` ends it at the next one |
| `scrollPadding` | number | inset between the frame and a `start`/`end` snap line; on a scroller it insets the snapport, on a child it insets that child's line (the CSS `scroll-margin` role) |

Text and icon colours the design leaves unset are checked against what is behind
them. If the scheme's default role does not reach a 4.5:1 contrast ratio (3:1
for icons), the default becomes black or white, whichever contrasts more. This
follows `background` overrides, filled component surfaces and chart tiles, and
applies to children inside a filled container. Explicit text or icon colours
(`color`, `textColor`, `labelColor`, `iconColor`, `foreground`) are always kept as
written, even when they contrast less.

`pointerEvents: none` removes the element from hit-testing without changing how
it paints: a press lands on whatever is drawn underneath. The value inherits, so
a subtree is skipped until a child sets `auto`. From Go the effective state is
`PointerEventsEnabled()`, and `SetPointerEvents` sets the property.

Scrolling, snap points and the Go shortcuts have their own page:
[Scrolling](/guide/scrolling/).

## Containers and spacing

Containers lay their children out in a row or a column and accept `spacing`,
its alias `gap`, `crossAxisAlign` and `mainAxisAlign`: `ButtonGroup`, `Toolbar`,
`Carousel`, `FABMenu`, `Tabs`, `NavigationBar`, `NavigationRail`,
`NavigationDrawer`, `Breadcrumb`, `List`, `Menu`, `Menubar`, `Card`, `Dialog`, `BottomSheet`, `SideSheet`,
`DatePicker`, `TimePicker`, `Tooltip`, `Popover`.

The two axes are the Flutter pair, and they replace the old single `align`:

| Property | Where it acts | Values |
|---|---|---|
| `crossAxisAlign` | across the flow: sideways in a `Column`, up and down in a `Row` | `start`, `center`, `end`, `stretch` |
| `mainAxisAlign` | along the flow, on the leftover space | `start`, `center`, `end`, `spaceBetween`, `spaceAround`, `spaceEvenly` |

Both default to `start`. A child that is a container still fills the cross axis
of its parent, so a `Column` inside a `Column` is full width; `stretch` forces
that for a leaf too. `mainAxisAlign` only has room to work when the children do
not already fill the axis, and in a `Wrap` it spreads each run; a `Stack` and a
`ClipRRect` overlay one box at a time, so they accept only the four geometric
values. `alignSelf` overrides the parent's `crossAxisAlign` for one child.

## From Go

The common box is a Go API as well as a design property:

```go
box := w.MustByID[*ui.Column]("page")
box.SetWidth(320)   // dp; a negative value returns it to auto
box.SetHeight(180)
box.SetSize(320, 180) // both at once, like the design's `size`
box.SetPadding(16)
box.SetMargin(8)
box.SetRadius(12)
box.SetBackground(0x6750A4FF) // a solid colour, replacing a role or a gradient
box.SetBorderThickness(1)
box.SetBorderColor(0x79747EFF)
box.SetFocusable(true) // add the element to the Tab order, like focusable: true
```

One side of a box is settable too, and `nil` removes the override so the side
follows its aggregate again. A pointer writes a real value, including a
negative margin (`new(-10.0)`, not `new(-10)`, which is a `*int`):

```go
box.SetPaddingX(new(16.0))     // left and right
box.SetPaddingY(new(8.0))      // top and bottom
box.SetMarginX(new(24.0))      // left and right
box.SetMarginY(new(12.0))      // top and bottom
box.SetMarginTop(new(-8.0))    // overlaps the box above
box.SetBorderXThickness(new(2.0)) // left and right
box.SetBorderYThickness(new(1.0)) // top and bottom
box.SetBorderLeftThickness(new(2.0))
box.SetBorderXColor(0x79747EFF)
box.SetBorderTopColor(0x6750A4FF)
box.SetRadiusTopLeft(new(0.0)) // a flat top-left corner
box.SetRadiusBottom(new(12.0))
box.SetMarginLeft(nil)          // follow marginX, then margin
```

Only the setters whose absent state has no number take a pointer. A margin or
radius side follows its aggregate when it is unwritten, and once a negative
margin is a real margin there is no value left to mean "none" — hence
`new(10.0)`/`nil`. The aggregate setters stay plain (`SetWidth`, `SetHeight`,
`SetSize`, `SetMinWidth`, `SetMaxWidth`, `SetMargin`, `SetPadding`,
`SetRadius`, …): their absent state is still a number (`-1` is auto or no
limit, `0` is none), so a pointer would add a second spelling without a second
meaning. An edge field on `Positioned` is cleared with `.Clear()`.

Every setter marks the tree dirty, so the next frame lays out and repaints
without a manual call. A size is dp, not a percentage: a percentage depends on
the parent the node is built in, which is a design-time fact. A colour is a
literal, because a role or a gradient has to be resolved against the scheme; the
getters (`Width`, `Height`, `Background`, …) read back what was set.

`id` is the handle every other Go call uses. See
[Finding elements](/guide/finding-elements/) for `ByID`, `MustByID` and
`Descendant`, and [Events](/guide/events/) for the handlers a component emits.

Every element also takes `onClick` and `onClickOutside`; the rest of the
[events](/guide/events/) belong to the components that emit them.
