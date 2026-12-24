---
title: "Setup"
---

A `setup { … }` block holds Go declarations that only the file it was written
in can read. It is for small, pure helpers next to a page: a label formatter, a
derived value, a shared constant.

```goi
setup {
	var name = "Kaan"

	func greet(n string) string {
		return "Hi, " + strings.TrimSpace(n)
	}
}

Window {
	Text { text: greet(name) }
}
```

The body is Go source. It may contain `import`, `const`, `var`, `type` and
`func` declarations. A package-level `:=` is not valid Go: write `var name =`
instead.

In a release build, `goi build` compiles supported setup and inline blocks into
native Go packages inside the app, so the binary runs real Go code and embeds
no interpreter or raw `.goi` source. Development commands (`goi run`,
`goi serve` and dev Android builds) still use
[Yaegi](https://github.com/traefik/yaegi) v0.16.3 to evaluate setup while the
app runs. That Yaegi release supports **Go 1.21 and Go 1.22**, so keep setup
code and its imports within the Go 1.22 language and standard library if the
same file should work in development too. A supported pattern that the native
compiler cannot express yet (for example a setup function called from the design
with a slice, map or declared shape parameter) stops `goi build` with a clear
native-setup error instead of shipping an interpreter fallback.

Imports are managed for you. Using `strings.TrimSpace` imports `strings`, using
`fmt.Println` imports `fmt`, and an import the body does not use is dropped, so
an unused import is not an error. A name that two standard packages share
(`rand`, `template`, `json`, `pprof`, `scanner`) resolves to the common one;
import the other spelling explicitly when you need it.

## Scope

- Every file has its own scope. A name in `Main.goi` is not visible in an
  imported fragment, and a fragment's names are not visible in the page that
  imports it.
- Every fragment **instance** gets its own copy of the fragment's setup state.
  Two `Counter {}` calls in one page therefore have two independent `count`
  values, not one shared value, and a fragment used inside a `for` loop gets one
  copy **per row**: an open or editing flag on one row does not reach its
  siblings. A row that leaves releases its copy, so a list that adds and removes
  rows does not keep their state.
- In development, each file compiles once into a shared program, not once per
  instance. Each instance carries only its variables; methods that read setup
  variables use a per-instance method table, and a file the dev program cannot
  express (such as a function with a non-primitive parameter) falls back to a
  per-instance interpreter, copy-on-write: instances that only read share one
  interpreter until a setup function reads or writes a setup variable.
- In a release build, `goi build` compiles every supported setup file into a
  generated Go package and the compiled design tree restores setup metadata
  without reparsing source. Fragment instances stay isolated, and the release
  binary never links Yaegi. All setup files in a build share the app's Go
  toolchain, so standard-library packages are compiled once by the Go compiler.
- Development runs load only the packages the body uses, including the ones
  imported for you: a setup block with no package reference registers none.
  Loading the whole standard library for every file would cost about 1.3 MB per
  file for nothing.
- A fragment previewed on its own runs its own setup, the same way `goicheck`
  and the editor preview do.

## Values and functions

A setup variable is an ordinary value in a property, when its Go type fits the
property:

```goi
setup {
	var label = "Total"
	var count = 3
}

Text { text: label }
Text { text: formatf("%d items", count) }
```

A setup function is called with the same expression grammar as the rest of the
design. Numbers, strings, bools, lists, maps and declared shapes cross the
boundary; a function may return one value and an optional `error`. Its result
has to fit the property it feeds, and a boolean position needs a bool result —
compare a number or a string first (`if count() == 1`, `scroll: status() == "active"`).
An event property needs a function that returns nothing; the result is not
ignored.

```goi
setup {
	func price(total float64, tax float64) float64 {
		return total * (1 + tax)
	}
}

Text { text: formatf("%.2f", price(100, 0.2)) }
```

A setup function called from the design takes primitive arguments; variadic
primitive parameters work too. Methods that read or write setup state work in
both the dev program and a native release build. Slices, maps and declared-shape
parameters work in the development fallback interpreter; because the native
compiler currently requires primitive parameters for functions called from the
design, such a file fails `goi build` with a native-setup error.

A setup variable may hold a function too: `var f = func(id string) string { … }`,
`var f func(id string) string = picked`, or `var f = picked`. It is callable in
a value or event like the declaration, and can be passed as a fragment's
handler prop.

Setup functions are evaluated while the design is running. Keep them pure and
cheap: a property that reads a setup function is evaluated again on every
expression pass. They should not touch nodes, start goroutines or block.

Setup values also drive control blocks, with the type their declaration gives
them:

```goi
setup {
	var show bool
	var mode = "compact"
	var items = []string{"one", "two"}
}

Window { Column {
	if show { Text { text: "shown" } }
	switch mode {
		case "compact":
			Text { text: "compact" }
		default:
			Text { text: "full" }
	}
	for _, item := range items { Text { text: item } }
} }
```

A bool is an `if` condition, a string or number can be a `switch` subject, and a
slice, map or number can be ranged over. A setup function follows the same rules
when it returns one of those types: `if ready()`, `switch mode()` and
`for _, row := range rows()`. A bare function name is not a value: write the
call, `text: greet("…")`.

## What setup does not take

- A generic function or type is rejected: neither the dev interpreter nor the
  native compiler accepts generic setup declarations.
- A variable initializer runs when the setup file is created. Reading `props`
  or `store` there is not reliable — it may see the zero value, or the
  interpreter may reject the initialization; use a function when the value has
  to follow the current store or props.
- `onBeforeMount`, `onMount` and `onUnmount` take no parameters and return
  nothing; another signature is a diagnostic rather than a silently ignored
  hook.
- The generated setup program reserves its own names, including `value`, `call`,
  `store`, `props` and the `goi…` helpers; a declared `type` also cannot reuse a
  shape name. Declaring one is a diagnostic.
- Keep setup code within Go 1.21/1.22 and the standard library: the dev
  interpreter supports that language level even when `goi build` compiles the
  same code with a newer Go toolchain.

## Props access

A fragment's `props` block is readable from its setup as `props.name`, with the
type the prop declared. A handler prop is a real function there: the instance supplies a store handler,
a setup function, or a setup variable holding a function, and setup calls it
like any local function. The supplied function has to match the prop's declared
parameters and result; names may differ.

```goi
props {
	title string
	count int
}

setup {
	func label() string {
		return fmt.Sprintf("%s:%d", props.title, props.count)
	}
}
```

Each fragment instance sees the values its caller passed; a prop the instance
leaves out is its type's zero value. A handler prop with no supplied handler
panics with a clear message if setup calls it. A prop passed as a store value is read
again when setup runs, so it follows `Store.SetData`. The entry file has no props
unless it is previewed as a fragment.

## Store access

Setup code can read the design's store values and call its handlers. The
store block may declare a handler with the `func` spelling or as a method, and
a handler may return one value:

```goi
store App {
	content string
	getFileName() string
	onSave(fileName string)
}

setup {
	import "fmt"

	func save() {
		name := store.App.getFileName()
		store.App.onSave(name)
		fmt.Println(store.App.content)
	}
}
```

`store.App.content` follows `Store.SetData`; the fields are refreshed when setup code
runs. A handler call uses the Go function registered with `Store.SetHandler`, and
its return value is available in setup. An event property, by contrast, takes
the handler without parentheses. The handler still belongs to Go: setup
only calls it.

A setup function may also assign a store value:

```goi
store App {
	status string
	loading bool
}

setup {
	func loaded() {
		store.App.loading = false
		store.App.status = "ready"
	}
}
```

The assignment reaches the design's data when the setup call returns, so
expressions, conditions and loops that read the store update on the next pass.
Setup still cannot write a design node directly. Store values are shared by
the file, so one instance's assignment is visible to every instance of that
fragment, the same as `Store.SetData`.

A list keeps the type the store declared. Rows `Store.SetData` stores may be
structs (fields matched by their `goi` tag, then name, ignoring case) or maps;
setup sees the shape from the design:

```goi
store App {
	tickets []ticket
}

type ticket struct {
	title  string
	unread bool
}

setup {
	func unread() int {
		n := 0
		for _, t := range store.App.tickets {
			if t.unread {
				n++
			}
		}
		return n
	}
}
```

`[]string`, `[]float64` and `map[string]int` arrive typed the same way, so a
setup function can take `[]ticket` or return `[]string` without a cast.

## Events

A setup function may be an event handler. The design passes it by name, without
parentheses, and its return value is ignored. An inline event function runs in
the same setup scope, so it can read and write these values too:

```goi
setup {
	var count = 0

	func increase() { count++ }
	func decrease() { count-- }
}

Window {
	Column {
		Text { text: formatf("Count: %d", count) }
		Button { label: "+" onClick: increase }
		Button { label: "-" onClick: decrease }
	}
}
```

The functions run on the UI goroutine. Keep them short, and read their state
through an ordinary property expression; the next expression pass picks up the
new value.

## Lifecycle

Three names are reserved for the framework. `onBeforeMount` runs once for each
visible instance when the design is bound, before the first frame is painted,
and again just before a hidden instance is shown (a condition, or a virtual row
scrolling back into the window). It may read `props` and `store` and set up the
state the first frame uses. `onMount` runs after the page's first frame is
painted, and again whenever a condition shows an instance after it was hidden,
or a virtual row scrolls back into the window. `onUnmount` runs when a condition
hides it, when the window closes, when a hot reload replaces the design, or when
a list removes its row (including a virtual row scrolling out):

```goi
setup {
	var loading = true

	func onBeforeMount() {
		// runs before the first frame, so this state is already set when it paints
		loading = true
	}

	func onMount() {
		loading = true
	}

	func onUnmount() {
		// release anything this instance opened
	}
}
```

All three hooks run on the UI goroutine. `onBeforeMount` runs while the design
loads, so the first paint waits for it; keep it short. `onMount` and
`onUnmount` are queued, so loading and the first paint never wait for them.
None is a design function: an element cannot call `onBeforeMount()`,
`onMount()` or `onUnmount()`.

Keep a hook short. A slow `onBeforeMount` delays the first frame; a slow
`onMount` or `onUnmount` delays the frame after the first paint. For real
background work, call a Go store handler and let Go run it in a goroutine; the
handler posts the result back with `Store.SetData`. Setup state is not safe to
touch from another goroutine.

## Watching values

`onMount` may register an effect: a callback that runs when one of the values it
depends on changes. The dependencies are passed as **addresses**, because a
plain value would be a copy the framework could never see change:

```goi
setup {
	var name string
	var saved int

	func onMount() {
		effect(func() {
			saved++
			fmt.Println("name is now", name)
		}, &name, &store.App.count)
	}
}
```

- At least one dependency is required, and every one is written with `&`.
  `goipls` reports both mistakes, and the run refuses them too.
- An effect belongs in `onMount`; a handler that calls it would register one more
  watch per call.
- Registering does not run the callback. The value a dependency had at that
  moment is the baseline, so showing a page does not fire its effects.
- Effects run when a frame starts, before layout: once per frame even when
  several dependencies changed, and again while a callback changes a value
  another effect watches. A chain that does not settle is stopped after a few
  rounds and reported.
- A dependency may be a setup variable, a store field (`&store.App.count`) or a
  prop of this fragment instance (`&props.count`).
- `onUnmount`, a hidden instance and a hot reload drop the registrations with the
  instance; nothing outlives it.
## The Router handle

A window has one Router. Setup code gets it as `router`, the same way it gets
`window`:

```goi
setup {
	func openUsers() {
		router.push("/users/42")
	}
}

Window {
	Router {
		path: "/"
		Route { path: "/" Text { text: "Home" } }
		Route { path: "/users/:id" Text { text: "User" } }
	}

	Button { label: "Open" onClick: openUsers }
	Button { label: "Back" onClick: router.back }
}
```

`router.push`, `replace`, `replaceAll`, `back`, `forward`, `reset`,
`openURL`, `param` and `query` are the Router actions and reads. `replaceAll`
clears the whole navigation stack before opening the path, which is what
sign-in and sign-out use. `back` steps to the previous entry and keeps the page
it left for `forward`; a new `push` discards those forward entries.
`param("id")` returns the captured segment of the active route and
`query("tab")` a query value, or `""` when absent; both also work as property
values such as `text: router.param("id")`. They run on the UI goroutine. Go
uses `Window.Router()` for the same Router.

## What setup cannot do

- Importing application packages is not supported yet: the interpreter has the
  Go standard library, not the app's module.
- Setup is not a sandbox. The standard library can read files and open network
  connections, so only load designs you trust.
- A setup variable is read-only from the design. A function may change its own
  variables, but the recommended shape is a pure function of its arguments.

## Hot reload

Editing a design reloads it and evaluates the setup blocks again. Setup
variables start from their initial values on every reload; keep state that must
survive in Go outside `Bind`, and push it into the design with `Store.SetData`.

A broken setup block or inline handler stops the reload and leaves the last
working page on screen. The error names the `.goi` file and line. The first
load checks inline handlers the same way, so a handler that would not compile is
reported before the window opens.

## Tools

The language server parses and type-checks each setup body with Go's own parser
and checker. A syntax or type error gets a squiggle on the `.goi` line, setup
values and functions complete in property values, and Go names, local variables
and imported package members complete inside the body. A setup value used in a
design is a variable: `Ctrl`-click jumps to its declaration, hover shows its Go
type, and references, rename and document highlight work on it. The `router`
handle and its actions also complete and show hover documentation in setup
bodies and inline handlers. Both editor extensions highlight the body as Go:
VS Code includes its Go grammar, and Zed injects the Go parser into the block.

`goicheck` evaluates setup blocks and type-checks inline event bodies, so
`goicheck -layout` catches a block that does not parse, an inline handler that
names something undefined, or a function that fails while the page is being
checked.

Setup support is detected for development runs. `auto` in `runFlags` (or
`buildFlags`) detects a setup block and adds the `setup` tag; `all` includes it
too. Without the tag, a core development build reports that the design uses
setup instead of treating its names as literals.

`goi build` compiles supported setup and inline blocks into native Go packages
in the app module, registers them with the public `setupgen` bridge, and embeds
a precompiled design tree. The release binary needs no Go toolchain at runtime
and carries neither Yaegi nor raw `.goi` source. Development commands still use
Yaegi v0.16.3, with its Go 1.21/1.22 language and standard-library limit.
