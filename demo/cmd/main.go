//go:build js && wasm

// Command goi-docs-demo renders the component examples embedded in the goi
// documentation site. The page selects one design with ?component=<slug>.
//
// It is built by scripts/build-component-demos.mjs into
// public/wasm/components/goi.wasm.gz and loaded by public/wasm/components/index.html.
package main

import (
	"fmt"
	"math"
	"os"
	"syscall/js"

	"github.com/goi-gui/goi/ui"
)

// themeSetter is kept in a package variable so the JS function is not collected
// while the page is alive.
var themeSetter js.Func

func main() {
	cfg := js.Global().Get("goiDemo")
	slug, theme := "", "light"
	if cfg.Truthy() {
		if v := cfg.Get("component"); v.Type() == js.TypeString {
			slug = v.String()
		}
		if v := cfg.Get("theme"); v.Type() == js.TypeString && (v.String() == "light" || v.String() == "dark") {
			theme = v.String()
		}
	}
	if !demos[slug] {
		fail(fmt.Errorf("unknown component demo %q", slug))
		return
	}

	app, err := ui.NewApp()
	if err != nil {
		fail(err)
		return
	}
	win, err := app.LoadWindow("ui/demos/" + slug + ".goi")
	if err != nil {
		fail(err)
		return
	}
	if err := win.Bind(func(w *ui.Window) error {
		bindDemo(w, slug)
		return nil
	}); err != nil {
		fail(err)
		return
	}
	win.Root().Theme.Set(theme)

	themeSetter = js.FuncOf(func(this js.Value, args []js.Value) any {
		if len(args) == 0 || args[0].Type() != js.TypeString {
			return nil
		}
		switch t := args[0].String(); t {
		case "light", "dark":
			app.Post(func() { win.Root().Theme.Set(t) })
		}
		return nil
	})
	js.Global().Set("goiSetTheme", themeSetter)

	if err := app.Run(); err != nil {
		fail(err)
	}
}

// bindDemo adds the small pieces of Go behaviour a component example needs
// to show something: a painter, a shader, terminal output, a model and
// palette commands. Everything else runs straight from the design file.
func bindDemo(w *ui.Window, slug string) {
	switch slug {
	case "canvas":
		chart, err := w.ByID[*ui.Canvas]("chart")
		if err != nil {
			return
		}
		chart.SetPainter(func(p ui.Painter) {
			width, height := p.Width(), p.Height()
			cy := height * 0.56
			p.Text("Canvas", 16, 14, 16, p.Color("onSurface"))
			p.Circle(width*0.28, cy, height*0.16, p.Color("primary"))
			p.RoundRect(width*0.45, cy-height*0.18, width*0.26, height*0.2, 12, p.Color("tertiary"))
			p.Arc(width*0.72, cy, height*0.14, 0, math.Pi*1.4, 6, p.Color("secondary"))
			p.Line(width*0.16, height*0.86, width*0.84, height*0.86, 3, p.Color("outline"))
		})

	case "shader":
		sh, err := w.ByID[*ui.Shader]("plasma")
		if err != nil {
			return
		}
		sh.SetFragment(shaderSource)
		sh.Animate(true)

	case "model3d":
		view, err := w.ByID[*ui.Model3D]("preview")
		if err != nil {
			return
		}
		cube := ui.NewCube(1)
		cube.Material.BaseColor = [4]float64{0.78, 0.28, 0.18, 1}
		view.SetModel(ui.ModelFromMesh(cube))

	case "drawerwrapper":
		drawer, err := w.ByID[*ui.DrawerWrapper]("drawer")
		if err != nil {
			return
		}
		if btn, err := w.ByID[*ui.Button]("openDrawer"); err == nil {
			btn.OnClick(func(ui.ClickEvent) { drawer.Toggle() })
		}

	case "commandpalette":
		palette, err := w.ByID[*ui.CommandPalette]("palette")
		if err != nil {
			return
		}
		palette.SetCommands(
			ui.Command{ID: "theme", Label: "Toggle dark mode", Detail: "Change the docs theme", Icon: "contrast", Shortcut: "Ctrl+K"},
			ui.Command{ID: "build", Label: "Build for the browser", Detail: "goi build --os js --arch wasm", Icon: "terminal", Shortcut: "Ctrl+B"},
			ui.Command{ID: "copy", Label: "Copy component example", Detail: "Use the .goi file from this page", Icon: "content_copy", Keywords: "snippet code"},
		)
	}
}

// shaderSource is the plasma example from the Shader page.
const shaderSource = `
@fragment fn fs_main(@location(0) uv: vec2f) -> @location(0) vec4f {
	let p = uv * 2.0 - vec2f(1.0);
	let r = length(p);
	let c = 0.5 + 0.5 * cos(vec3f(0.0, 2.0, 4.0) + r * 6.0 - goi.size.w * 2.0);
	return vec4f(c, 1.0);
}`

func fail(err error) {
	fmt.Fprintln(os.Stderr, err)
	if fn := js.Global().Get("goiDemoError"); fn.Type() == js.TypeFunction {
		fn.Invoke(err.Error())
	}
	select {}
}
