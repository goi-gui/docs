---
title: "Components"
---

Every element the `.goi` format knows, grouped by what it is for. Each name
links to its own page with a `.goi` example, its properties and a Go example.

The framework has three layers: layout primitives (`Column`, `Row`, `Stack`, …),
plain drawing and content nodes (`Rectangle`, `Image`, `SVG`, `Text`, `Code`,
`Terminal`) and the Material 3 components. They all share one box and one way of being driven from Go.

## Layout and structure

- [Window](/components/window/) — The root of the tree.
- [Column](/components/column/) — Stacks children vertically, top to bottom.
- [Row](/components/row/) — Places children left to right.
- [Flex](/components/flex/) — A Row or a Column, chosen by its `direction` property.
- [Stack](/components/stack/) — Overlays children on top of each other, last child on top.
- [Positioned](/components/positioned/) — Anchors a child inside a Stack.
- [Wrap](/components/wrap/) — Flows children left to right and starts a new run when the next child does not fit.
- [Grid](/components/grid/) — Places children in equal-width columns, as rows or packed like a pinboard.
- [SplitView](/components/splitview/) — Two panes with a draggable divider, for a sidebar and a page.
- [AspectRatio](/components/aspectratio/) — Sizes its box from a width/height ratio and lets the other axis follow.
- [ClipRRect](/components/cliprrect/) — Cuts its children to a rounded box.
- [Divider](/components/divider/) — A one-pixel rule between content.
- [TitleBar](/components/titlebar/) — A Row that moves the window when dragged.
- [GestureDetector](/components/gesturedetector/) — Wraps a child and reports a double tap, a long press and a pan.
- [Draggable](/components/draggable/) — Lifts its content for a drag and paints a ghost at the pointer.
- [DropTarget](/components/droptarget/) — Accepts a dragged element or a desktop file.
- [Dismissible](/components/dismissible/) — Wraps a row that can be swiped away.
- [DrawerWrapper](/components/drawerwrapper/) — A navigation drawer that slides over the content with a swipe.
- [RefreshIndicator](/components/refreshindicator/) — Turns a pull at the top of a scroll view into a refresh.
- [Hero](/components/hero/) — Flies a shared element from one page to the same tag on another.

## Text and content

- [Text](/components/text/) — One run of text at a Material 3 type-scale role.
- [RichText](/components/richtext/) — One paragraph of styled runs.
- [RichTextEditor](/components/richtexteditor/) — A multiline editor with bold, italic, underline, strike and code runs.
- [Icon](/components/icon/) — One Material Symbols glyph, sized and tinted on its own.
- [Kbd](/components/kbd/) — A keyboard shortcut drawn as separate keycaps.
- [Code](/components/code/) — A syntax-highlighted code block.
- [Markdown](/components/markdown/) — A markdown document, rendered as elements.
- [Mermaid](/components/mermaid/) — A Mermaid diagram, drawn from its source.
- [Terminal](/components/terminal/) — A character-cell terminal backed by an app-supplied tty.
- [WebView](/components/webview/) — A native system web view (WebKitGTK on Linux Wayland).

## Graphics

- [Rectangle](/components/rectangle/) — A plain colored box.
- [Canvas](/components/canvas/) — A box painted with Go drawing commands.
- [Shader](/components/shader/) — A box filled by a custom WGSL fragment shader.
- [Model3D](/components/model3d/) — A depth-buffered 3D model viewer with orbit controls and OBJ/glTF loading.
- [CameraView](/components/camera-view/) — A live camera preview with facing, mirror, zoom, fit and automatic lifecycle.
- [QRCode](/components/qrcode/) — A scannable QR Code drawn from a text payload.
- [Barcode](/components/barcode/) — A Code 128 barcode for printable ASCII data.
- [Image](/components/image/) — Draws a decoded bitmap.
- [SVG](/components/svg/) — Draws an SVG file, with `currentColor` set from the design.

## Actions

- [Button](/components/button/) — The ordinary Material 3 button.
- [IconButton](/components/iconbutton/) — A square button that holds only an icon.
- [FAB](/components/fab/) — The floating action button: the primary action of a page.
- [FABMenu](/components/fabmenu/) — A FAB that expands into a column of actions.
- [ButtonGroup](/components/buttongroup/) — A row of related buttons that share one shape and one gap.
- [SplitButton](/components/splitbutton/) — A primary action with an attached menu trigger.
- [SegmentedButton](/components/segmentedbutton/) — A horizontal set of segments.
- [Chip](/components/chip/) — A compact, rounded element for filters, inputs, suggestions and tags.
- [Toolbar](/components/toolbar/) — A horizontal strip of compact controls.

## Input and selection

- [Form](/components/form/) — Groups fields and validates them on submit.
- [Checkbox](/components/checkbox/) — A binary choice with an optional label.
- [RadioButton](/components/radiobutton/) — One option in a set where exactly one is chosen.
- [Switch](/components/switch/) — A single on/off control with an optional label and optional glyph in the thumb.
- [Slider](/components/slider/) — A continuous value control.
- [Rating](/components/rating/) — A row of stars for a small score.
- [TextField](/components/textfield/) — An editable single-line field with a floating label.
- [SearchBar](/components/searchbar/) — A text field shaped as a search input, with a leading search glyph.
- [NumberField](/components/numberfield/) — A numeric text field with a stepper and a range.
- [OTPField](/components/otpfield/) — A row of single-digit cells for a one-time code.
- [TextArea](/components/textarea/) — A multiline text field.
- [Select](/components/select/) — A field that opens a list of options and keeps one.
- [TransferList](/components/transferlist/) — Two lists with arrows for moving options between available and selected.
- [DatePicker](/components/datepicker/) — A calendar surface for picking a date.
- [DateRangePicker](/components/daterangepicker/) — A calendar surface for picking a start and an end date.
- [TimePicker](/components/timepicker/) — An M3 time picker with a clock dial or two typed fields, a 12-hour display and AM/PM.
- [ColorPicker](/components/colorpicker/) — A saturation/value square, hue and alpha bars, and a hex field for picking a colour.

## Containers and lists

- [Card](/components/card/) — A Material 3 surface that groups related content.
- [Accordion](/components/accordion/) — A header with a body that opens and closes under it.
- [TreeView](/components/treeview/) — A vertical group of tree items, for a file tree or a nested menu.
- [TreeItem](/components/treeitem/) — One row in a tree: an expanding arrow, leading and trailing bodies, a label and nested rows.
- [List](/components/list/) — A vertical container for `ListItem`s and `MenuItem`s.
- [ListItem](/components/listitem/) — One row in a list: leading icon, label, optional supporting line, trailing affordance.
- [Table](/components/table/) — A sortable data grid with declared columns and rows, selectable and sortable from a design or from Go.
- [TableColumn](/components/table/#tablecolumn), [TableRow](/components/table/#tablerow), [TableCell](/components/table/#tablecell) — the parts of a table, documented with it.
- [TreeTable](/components/treetable/) — A hierarchical data grid with indented, expandable rows.
- [Carousel](/components/carousel/) — A horizontally snapping strip of cards.
- [CarouselItem](/components/carouselitem/) — One card in a carousel: clipped child, label over a scrim, and press feedback.

## Overlays and feedback

- [Dialog](/components/dialog/) — A modal surface for a decision or a short form.
- [BottomSheet](/components/bottomsheet/) — A surface anchored to the bottom edge.
- [SideSheet](/components/sidesheet/) — A surface anchored to a side edge, for settings or detail.
- [Menu](/components/menu/) — A popup list of `MenuItem`s.
- [MenuItem](/components/menuitem/) — One row in a menu.
- [Menubar](/components/menubar/) — A row of menu titles, each opening a menu under it; its titles are [MenuButton](/components/menubar/#properties) elements, which can also stand alone as dropdown buttons.
- [ContextMenu](/components/contextmenu/) — Content that opens a menu where the pointer was.
- [Popover](/components/popover/) — A panel that floats against the box of its children.
- [CommandPalette](/components/commandpalette/) — A window-wide launcher with a searchable list of commands.
- [Snackbar](/components/snackbar/) — A short, transient message at the bottom of the screen.
- [Banner](/components/banner/) — A message the page keeps: a severity, optional detail and one action.
- [Tooltip](/components/tooltip/) — A hint that wraps the control it explains and floats above it on hover.

## Navigation

- [TopAppBar](/components/topappbar/) — The bar at the top of a screen: a leading icon, a title and a trailing icon.
- [NavigationBar](/components/navigationbar/) — The bottom navigation bar for the compact window class.
- [NavigationRail](/components/navigationrail/) — The side navigation rail for medium and expanded windows.
- [NavigationDrawer](/components/navigationdrawer/) — A modal drawer that lists the same destinations as the rail and bar.
- [NavigationItem](/components/navigationitem/) — One destination in a navigation bar, rail or drawer.
- [Breadcrumb](/components/breadcrumb/) — A trail of destinations, with the separators between them.
- [Pagination](/components/pagination/) — A row of page numbers with previous and next arrows.
- [Stepper](/components/stepper/) — A numbered wizard or progress sequence with completed, active and upcoming steps.
- [Tabs](/components/tabs/) — A tab bar that groups `Tab` children.
- [Tab](/components/tab/) — One tab in a tab bar.
- [Router](/components/router/) — Shows the page whose path matches the current location, animates the move, and keeps a history for Back.

## Status and progress

- [Badge](/components/badge/) — A small count or status dot, usually overlaid on an icon with `Positioned` or `Stack`.
- [LinearProgress](/components/linearprogress/) — A horizontal progress bar.
- [CircularProgress](/components/circularprogress/) — A circular progress ring.
- [LoadingIndicator](/components/loadingindicator/) — The M3 indeterminate loading shape.
- [Skeleton](/components/skeleton/) — A shimmering placeholder for content that has not arrived.
- [Timeline](/components/timeline/) — A vertical feed of events with a rail, time, title, supporting text and optional icon markers. Each event is a [TimelineItem](/components/timeline/#timelineitem).

## Media

Both play through ffmpeg, which has to be on `PATH`; both can hide their controls
and be driven from `.goi` (`clip.play()`) or Go (`app.PlayMedia(clip)`).

- [Audio](/components/audio/) — A sound player with a built-in transport bar.
- [Video](/components/video/) — A video player, decoded with ffmpeg.

## Maps and geometry

- [Map](/components/map/) — OpenStreetMap tiles with pan, zoom and overlay children.
- [Geom](/components/geom/) — One filled and stroked polygon on a map.
- [Point](/components/point/) — A marker on a map, with any children.
- [Path](/components/path/) — An open polyline between coordinates on a map.

## Charts

Charts take `ChartSeries` children, so a design holds its own data:
`categories: ["Jan", "Feb"]` names the points and one child per line carries
`label`, `values` and `color`. `SankeyChart` instead takes `SankeyLink`
children. See [LineChart's data](/components/linechart/#the-data).

Charts draw the chrome their kind supports — `grid`, `axis`, `legend` and
`values` — and are interactive: hovering shows a tooltip, clicking fires
`onSelect` with the point index. An app whose numbers move replaces the design's
data with `SetData`.

A legend is a switch as well as a key: clicking an entry hides that series (or
that slice, on a pie) and clicking it again brings it back. A hidden entry stays
in place, dimmed, and the value scale and the pie's shares follow what is left.
The last visible entry cannot be turned off, so a chart never ends up with
nothing to click.

- [LineChart](/components/linechart/) — A line per series through the points.
- [AreaChart](/components/areachart/) — A line with the space under it filled.
- [BarChart](/components/barchart/) — Grouped, stacked or horizontal bars.
- [PieChart](/components/piechart/) — Slices, or a donut with a hole.
- [ScatterChart](/components/scatterchart/) — One dot per value, no line.
- [RadarChart](/components/radarchart/) — One polygon per series over a spoke per category.
- [GaugeChart](/components/gaugechart/) — One value as an arc, with the number inside.
- [CandlestickChart](/components/candlestickchart/) — Open, high, low and close prices as rising and falling candles.
- [HeatmapChart](/components/heatmapchart/) — A matrix of values coloured on a sequential scale.
- [FunnelChart](/components/funnelchart/) — Stacked, centred trapezoids whose widths follow each stage value.
- [TreemapChart](/components/treemapchart/) — Nested-looking rectangles sized by each tile's share, squarified for readable shapes.
- [SankeyChart](/components/sankeychart/) — Flow bands between nodes, with node columns placed from sources to sinks.

## Shared behaviour

The box is the same on every element: size, spacing, background, border,
corners, shadow, opacity and transforms. Its table and Go setters are on
[Common properties](/guide/common-properties/).

- [Events](/guide/events/) — the handler properties and their Go subscriptions.
- [Scrolling](/guide/scrolling/) — offsets, snap points, scroll events and auto-scroll.
- [Colours](/guide/colours/), [Theming](/guide/theming/) and
  [Custom colours](/guide/custom-colors/) — how a component gets its colours.
- [Fonts](/guide/fonts/) and [Icons](/icons/) — the type and glyph a component
  draws.
- [Shadows](/guide/shadows/), [Rotate](/guide/rotate/), [Scale](/guide/scale/),
  [Transitions](/guide/transitions/), [Enter and exit](/guide/enter-exit/) and [Tweens](/guide/tweens/) — the visual
  properties and motion.
- [Finding elements](/guide/finding-elements/) — `ByID`, `MustByID` and
  `Descendant` from Go.
