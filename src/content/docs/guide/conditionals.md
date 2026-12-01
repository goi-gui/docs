---
title: "Conditional"
sidebar:
  label: "Conditional"
---

`if` picks one arm of elements, written the way Go writes it. It switches
elements, not text or properties: each arm holds members of the parent element,
and only the matching arm is shown.

```goi
Window {
	Column {
		if app.dark {
			Text {
				text: "Dark"
			}
		} else if window.width > 900 {
			Text {
				text: "Wide"
			}
		} else {
			Text {
				text: "Light"
			}
		}
	}
}
```

## What a condition can read

The condition is an ordinary expression and must resolve to a `bool`. It may
use:

| Source | Example |
|---|---|
| the colour scheme | `app.dark`, `app.theme`, `app.os` |
| the window | `window.width`, `window.height` |
| the store | `store.App.Loading` |
| a fragment's props | `props.Expanded` |
| a declared id | `panel.checked`, `menu.visible` |

and combine them with comparisons, `&&`, `||`, `!` and `?:`:

```goi
store App {
	Loading bool
	Count   int
	job     string
}
```

```goi
if store.App.Count > 0 && !store.App.Loading {
	Text {
		text: formatf("%d items", store.App.Count)
	}
}
```

## Reactivity

A Go-set bool property re-evaluates the condition on the next frame, so a
checkbox is a fully reactive condition without any extra wiring:

```goi
Column {
	Checkbox {
		id:    detailed
		label: "Show details"
	}

	if detailed.checked {
		Text {
			text: "Extra detail"
		}
	}
}
```

```go
w.MustByID[*ui.Checkbox]("detailed").Checked.Set(true)
```

`SetData` works the same way: setting `store.App.Loading` shows and hides an arm
without rebuilding the window.

## How the arms are built

- Every arm is built when the window loads and only the matching one is shown,
  so a hidden arm costs no layout.
- An arm holds elements and blocks only. An `if` inside a `Text` is an error,
  because a leaf has no children to switch.
- Blocks nest: an inner `if` shows only where its outer arm also shows.
- An `if` inside a `for` body sees the loop variables.
- Ids inside arms are registered like any other id, so two arms cannot declare
  the same one.

## Matching one value: switch

`switch` compares one value against a list of cases, with Go's spelling:

```goi
Column {
	switch store.App.job {
	case "swe", "eee", "fe":
		Text {
			text: "Engineer"
		}
	case "teacher":
		Text {
			text: "Teacher"
		}
	default:
		Text {
			text: "Something else"
		}
	}
}
```

The subject is any value expression: a store variable, a prop, a reference to
an `id` property, or something computed (`switch store.App.Count > 9 ? "many" :
"few"`). A case may hold several values separated by commas.

- The first arm with a matching value wins; `default` shows when none does.
- At most one `default` is allowed; leaving it out means no arm shows on a miss.
- A switch is a block, so it holds elements and blocks only, and can sit inside
  an `if` or a `for`.
- Every arm is built with the window and only the chosen one is shown, exactly
  like `if`.

## Choosing a value instead of an element

When the choice is a value rather than a block, use the ternary form. It works
anywhere a value works:

```goi
Button {
	label: "Toggle theme"
	leadingIcon:  app.dark ? "light_mode" : "dark_mode"
}
```

The two branches of `?:` must have compatible types: both strings, both numbers,
both colours, or both bools.

## Choosing between more than two values

The `conditional` modifier is the value form of a `switch`: each line is
`condition: value`, and the first condition that holds picks the value. A
`default: value` line is the fallback when none of them holds.

```goi
Column {
	gap: conditional {
		!store.App.isWide: 10
		store.App.isWide: 20
		default: 4
	}
}
```

```goi
for i, l := range store.App.results {
	Text {
		text: conditional {
			l == "W": "✅"
			l == "D": "🏁"
			l == "L": "❌"
		}
	}
}
```

- The first true condition wins and the rest are never evaluated. A condition
  may be a bool-returning setup or handler call; a non-bool result must be
  compared first (`count() == 1`).
- `default` is the fallback when no condition holds; without one the property
  returns to its own declared value, the way an `if` with no matching arm shows
  nothing.
- Any property takes one, and each value is checked against that property's type.
- A condition is a bool expression; a bare name works when it is a setup
  variable or a bool loop variable (`isFavourite: red`), so a toggle declared in
  `setup` reads without `store.App.`.
- Like an `if`, it re-evaluates every frame, so a store field or a Go-set
  property changes it without a reload.

`conditional`, [`responsive`](/syntax/#responsive-values) and [`state`](/guide/states/)
nest in any order, so a value can follow the window width, the data and the
pointer together. The [syntax reference](/syntax/#conditional-values) has the
short form, and [State](/guide/states/) and [Responsive](/guide/responsive/) show
the nesting.
