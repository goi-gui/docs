---
title: "Wrap"
---

Flows children left to right and starts a new run when the next child does not fit.

[All components](/components/)

<div class="goi-demo" style="height: 140px">
  <iframe src="/wasm/components/index.html?component=wrap" title="Wrap live example" loading="lazy"></iframe>
</div>

## In a `.goi` file

```goi
Wrap {
	spacing: 8

	Chip {
		label: "One"
	}

	Chip {
		label: "Two"
	}

	Chip {
		label: "Three"
	}
}
```

## Properties

This is a container: `spacing` and its alias `gap`, `crossAxisAlign` and `mainAxisAlign` are the shared container properties described on [Common properties](/guide/common-properties/#containers-and-spacing).

## From Go

```go
wrap := w.MustByID[*ui.Wrap]("chips")
wrap.Spacing.Set(12)
```

Every element also accepts the [common properties](/guide/common-properties/).
