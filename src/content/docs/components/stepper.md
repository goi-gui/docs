---
title: "Stepper"
---

A numbered progress sequence for a wizard or a multi-step flow. Earlier steps are
marked completed, the current step is filled and later steps stay outlined.

[All components](/components/)

<p align="center">
  <img src="/img/components/stepper-light.png" alt="Stepper in light mode" style="max-width:45%; height:auto; margin:0 1%;" />
  <img src="/img/components/stepper-dark.png" alt="Stepper in dark mode" style="max-width:45%; height:auto; margin:0 1%;" />
</p>

## In a `.goi` file

```goi
Stepper {
	id:      signupSteps
	width:   100%
	active:  1

	Step {
		label: "Account"
	}

	Step {
		label:      "Profile"
		supporting: "Name and photo"
	}

	Step {
		label: "Done"
	}
}
```

Each child is a `Step` with a `label` and optional `supporting` line. The
parent's `active` is a zero-based step index: steps before it are completed
(primary disc with a check), `active` is filled with its number, and later steps
have an outlined disc with their number. `error: true` paints a step and its
connector in the error role with an alert mark; `disabled: true` dims it.

`orientation: vertical` stacks steps top to bottom with the disc on the leading
side; the default `horizontal` gives every step an equal-width column. In a
right-to-left window horizontal steps and the vertical disc side mirror.

## Properties

### Stepper

| Property | Type | Default | Notes |
|---|---|---|---|
| `active` | number | `0` | zero-based current step |
| `orientation` | enum | `horizontal` | `horizontal` or `vertical` |
| `linear` | bool | `true` | when linear, only the current and earlier steps can be picked; `false` lets a press jump to any enabled step |

### Step

| Property | Type | Default | Notes |
|---|---|---|---|
| `label` | string | — | step title |
| `supporting` | string | — | optional second line under the title |
| `error` | bool | `false` | error colour, alert mark and error connector |
| `disabled` | bool | `false` | dims the step and blocks picks |

## From Go

Pressing an enabled, allowed step updates `Active` and emits `OnSelect` with its
index. The wizard's own Next and Back buttons can simply write `Active`:

```go
steps := w.MustByID[*ui.Stepper]("signupSteps")
steps.OnSelect(func(i int) {
	// react to a step click
})
w.MustByID[*ui.Button](w, "next").OnClick(func(ui.ClickEvent) {
	if steps.Current() < steps.StepCount()-1 {
		steps.Active.Set(float64(steps.Current() + 1))
	}
})
```

`Current()` is the clamped active index, `StepCount()` the number of steps, and
`SelectStep(index, disabled)` performs the same linear/disabled check as a
press.

Every element also accepts the [common properties](/guide/common-properties/).
