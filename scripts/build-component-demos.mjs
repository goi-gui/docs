// Build the live component examples for the docs site.
//
// For every component page it wraps the page's first ```goi example in a
// Window, writes it under demo/assets/ui/demos, builds the shared wasm app and
// compresses it into public/wasm/components/goi.wasm.gz. It also replaces the
// screenshot blocks on those pages with the matching demo frame.
//
// Run from the docs checkout with: npm run demos
// Needs goi (v0.43.1 or newer) on PATH, or GOI=/path/to/goi.

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const docs = join(root, "src/content/docs");
const components = join(docs, "components");
const demo = join(root, "demo");
const out = join(root, "public/wasm/components");
const heights = JSON.parse(readFileSync(join(root, "scripts/component-demo-heights.json"), "utf8"));

// These components cannot show a useful example in a browser build, so their
// pages keep the screenshot: WebView's native features differ in a browser
// iframe (cross-origin framing limits), Mermaid has no wasm rasterizer there,
// CameraView would ask for camera permission just by opening the page, Window's
// example has no content, and Terminal's optional font adds ~9 MiB to the
// shared wasm.
const keepScreenshots = new Set(["camera-view", "mermaid", "terminal", "webview", "window"]);

// Pages whose example is a list of small siblings: wrapping them into rows
// keeps the live demo short instead of one tall column.
const wrapLayout = new Set([
  "button", "card", "chip", "circularprogress", "fab", "iconbutton",
  "image", "kbd", "loadingindicator", "radiobutton", "segmentedbutton", "slider",
  "svg", "switch",
]);

const chartData = {
  areachart: `AreaChart {
	id:         costs
	width:      100%
	height:     240
	stacked:    true
	legend:     true
	categories: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"]

	ChartSeries {
		label:  "2025"
		values: [12, 18, 15, 24, 21, 29]
	}

	ChartSeries {
		label:  "2026"
		values: [16, 22, 19, 28, 26, 34]
		color:  theme.tertiary
	}
}`,
  barchart: `BarChart {
	id:         sales
	width:      100%
	height:     240
	legend:     true
	values:     true
	barRadius:  6
	barGap:     4
	categories: ["Jan", "Feb", "Mar", "Apr", "May"]

	ChartSeries {
		label:  "2025"
		values: [12, 18, 15, 24, 21]
	}

	ChartSeries {
		label:  "2026"
		values: [16, 22, 19, 28, 26]
		color:  theme.tertiary
	}
}`,
  scatterchart: `ScatterChart {
	id:         latency
	width:      100%
	height:     240
	points:     true
	categories: ["1", "2", "3", "4", "5"]

	ChartSeries {
		label:  "A"
		values: [8, 15, 11, 24, 19]
	}

	ChartSeries {
		label:  "B"
		values: [14, 9, 18, 12, 26]
		color:  theme.tertiary
	}
}`,
  radarchart: `RadarChart {
	id:         satisfaction
	width:      100%
	height:     260
	legend:     true
	points:     true
	categories: ["Speed", "Comfort", "Range", "Safety", "Price"]

	ChartSeries {
		label:  "Model A"
		values: [8, 6, 7, 9, 5]
	}

	ChartSeries {
		label:  "Model B"
		values: [8, 9, 7, 8, 7]
		color:  theme.tertiary
	}
}`,
};

// A few first examples need a hint so their state is visible in a standalone
// demo, or an asset that exists in the docs container.
function transform(slug, code) {
  if (chartData[slug]) return chartData[slug];
  if (slug === "splitview") {
    return `SplitView {
	ratio:   0.35
	divider: 8
	width:   100%
	height:  320

	Column {
		width:      100%
		height:     100%
		padding:    16
		spacing:    8
		background: theme.surfaceContainerLow

		Text { text: "Sidebar" role: titleMedium }
		Text { text: "Navigation" role: bodySmall color: theme.onSurfaceVariant }
	}

	Column {
		width:   100%
		height:  100%
		padding: 16
		spacing: 8

		Text { text: "Page" role: titleMedium }
		Text { text: "Drag the divider" role: bodySmall color: theme.onSurfaceVariant }
	}
}`;
  }
  if (slug === "divider") {
    return `Column {
	width:   320
	spacing: 16

	Divider {}

	Row {
		height:  48
		spacing: 12

		Text { text: "Left" }
		Divider { variant: vertical }
		Text { text: "Right" }
	}
}`;
  }
  if (slug === "drawerwrapper") {
    return `Window {
	title:      "DrawerWrapper"
	theme:      light
	background: theme.surface

	DrawerWrapper {
		id:   drawer
		mode: overlay

		$leading {
			NavigationDrawer {
				label: "Categories"
				width: 300

				NavigationItem { label: "Home" leadingIcon: home selected: true }
				NavigationItem { label: "Search" leadingIcon: search }
				NavigationItem { label: "Settings" leadingIcon: settings }
			}
		}

		Column {
			width:   100%
			height:  100%
			padding: 32
			spacing: 16
			background: theme.surface

			Text { text: "Content" role: headlineMedium }
			Text { text: "Slides over the page." role: bodyLarge }
			Button { id: openDrawer label: "Open drawer" width: 200 }
		}
	}
}`;
  }

  code = code
    .replaceAll('"goi://images/cover.png"', '"goi://images/cover.jpg"')
    .replaceAll('"goi://cover.jpg"', '"goi://images/cover.jpg"')
    .replaceAll('"cover.jpg"', '"goi://images/cover.jpg"')
    .replaceAll('"avatar.jpg"', '"goi://images/avatar.jpg"')
    .replaceAll('"./photos/me.jpg"', '"goi://images/sample.jpg"')
    .replaceAll('"https://picsum.photos/600/400"', '"goi://images/sample2.jpg"')
    .replaceAll('"./icons/star.svg"', '"goi://images/star.svg"');

  if (slug === "accordion") {
    code = code.replace('supporting: "Takes 3-5 working days"', 'supporting: "Takes 3-5 working days"\n\texpanded: true');
  }
  if (slug === "card") {
    code = code.replace('supporting: "Surface container low"', 'supporting: "Surface container low"\n\theight: 88');
  }
  if (slug === "dismissible") {
    code = code.replace('label: "Swipe left to delete"', 'label: "Swipe left to delete"\n\t\t\theight: 88');
  }
  if (slug === "droptarget") {
    code = code.replace('label: "Drop files here"', 'label: "Drop files here"\n\t\t\theight: 88');
  }
  if (slug === "fabmenu") {
    code = code.replace("expanded: false", "expanded: true");
  }
  if (slug === "gesturedetector") {
    code = code.replace('label: "Drag me"', 'label: "Drag me"\n\t\t\theight: 88');
  }
  if (slug === "grid") {
    code = code
      .replace('label: "One"', 'label: "One"\n\t\theight: 88')
      .replace('label: "Two"', 'label: "Two"\n\t\theight: 88')
      .replace('label: "Three"', 'label: "Three"\n\t\theight: 88');
  }
  if (slug === "markdown") {
    code = code.replace("id: readme", "id: readme\n\twidth: 100%\n\theight: 140");
  }
  if (slug === "positioned") {
    code = code.replace('label: "Top left"', 'label: "Top left"\n\t\t\t\theight: 88');
  }
  if (slug === "model3d") {
    code = code.replace(/^\s*src:\s+"goi:\/\/models\/cube\.glb"\n/m, "");
  }
  if (slug === "commandpalette") {
    code = code.replace('placeholder: "Search commands…"', 'placeholder: "Search commands…"\n\topen:        true');
  }
  if (slug === "contextmenu") {
    code = code.replace("ContextMenu {", "ContextMenu {\n\topen: true");
  }
  if (slug === "toolbar") {
    return `Toolbar {
	spacing: 4

	IconButton {
		icon: format_bold
	}

	IconButton {
		icon: format_italic
	}

	Divider {
		variant: vertical
		height: 24
	}

	IconButton {
		icon: format_underlined
	}
}`;
  }
  if (slug === "navigationbar") {
    code = code.replace(/visible: responsive \{[^}]*\}/, "visible: true");
  }
  if (slug === "titlebar") {
    code = code.replace("Window {", "Window {\n\ttheme: light\n\tbackground: theme.surface");
  }
  if (slug === "tab") {
    code = `Tabs {
	Tab {
		label:    "Overview"
		selected: true
	}

	Tab {
		label:       "Specs"
		leadingIcon: tune
	}
}`;
  }
  return code;
}

function wrap(slug, title, code) {
  const body = transform(slug, code.trimEnd());
  if (body.trimStart().startsWith("Window {")) {
    return body.trimEnd() + "\n";
  }
  const indented = body.split("\n").map((line) => (line.length ? "\t\t" + line : line)).join("\n");
  const content = wrapLayout.has(slug)
    ? `\t\tWrap {
\t\t\twidth: 100%
\t\t\tspacing: 16
\t\t\tmainAxisAlign: center
\t\t\tcrossAxisAlign: center

${indented.split("\n").map((line) => (line.length ? "\t" + line : line)).join("\n")}
\t\t}`
    : indented;
  return `Window {
	title: "${title}"
	width: 720
	height: 420
	theme: light
	background: theme.surface

	Column {
		width: 100%
		height: 100%
		padding: 24
		gap: 16
		mainAxisAlign: center
		crossAxisAlign: center

${content}
	}
}
`;
}

function pageHeight(slug) {
  // Markdown needs room for its explicit height.
  if (slug === "markdown") return 220;
  return Math.max(96, Math.min(540, heights[slug] ?? 300));
}

function demoBlock(slug, title) {
  return `<div class="goi-demo" style="height: ${pageHeight(slug)}px">
  <iframe src="/wasm/components/index.html?component=${slug}" title="${title} live example" loading="lazy"></iframe>
</div>`;
}

function syncPage(file, slug, title) {
  let text = readFileSync(file, "utf8");
  const before = text;
  text = text.replace(/<div class="goi-demo"[\s\S]*?<\/div>\n*/g, "");
  text = text.replace(/^<p align="center">\n[\s\S]*?<\/p>\n*/gm, (block) =>
    block.includes('/img/components/') ? "" : block,
  );
  text = text.replace(/\n{3,}/g, "\n\n");
  const link = "[All components](/components/)\n";
  const at = text.indexOf(link);
  if (at < 0) throw new Error(`${file}: no [All components] link`);
  const insertAt = at + link.length;
  const block = "\n" + demoBlock(slug, title) + "\n";
  text = text.slice(0, insertAt) + block + text.slice(insertAt);
  text = text.replace(/\n{3,}/g, "\n\n").replace(/\n*$/, "\n");
  if (text !== before) writeFileSync(file, text);
  if (text.includes('/img/components/')) console.warn(`warn: ${slug} still references a screenshot`);
}

// ---- 1. collect and generate component designs

const demos = new Map();
const titles = new Map();
for (const name of readdirSync(components).filter((n) => n.endsWith(".md")).sort()) {
  const slug = name.slice(0, -3);
  const text = readFileSync(join(components, name), "utf8");
  const title = text.match(/^title:\s*"([^"]+)"/m)?.[1] ?? slug;
  titles.set(slug, title);
  if (keepScreenshots.has(slug)) continue;
  const match = text.match(/```goi\n([\s\S]*?)```/);
  if (!match) {
    console.warn(`skip: ${slug} has no goi example`);
    continue;
  }
  demos.set(slug, wrap(slug, title, match[1]));
}

const demosDir = join(demo, "assets/ui/demos");
rmSync(demosDir, { recursive: true, force: true });
mkdirSync(demosDir, { recursive: true });
for (const [slug, source] of demos) {
  writeFileSync(join(demosDir, slug + ".goi"), source);
}
const slugList = [...demos.keys()].sort();
writeFileSync(
  join(demo, "cmd/slugs.go"),
  "// Code generated by scripts/build-component-demos.mjs; DO NOT EDIT.\n\npackage main\n\nvar demos = map[string]bool{\n" +
    slugList.map((slug) => `\t"${slug}": true,\n`).join("") +
    "}\n",
);
console.log(`demos: ${demos.size} component designs`);

// ---- 2. build the shared wasm app and compress it

const goi = process.env.GOI || "goi";
const build = spawnSync(goi, ["build", "--os", "js", "--arch", "wasm"], {
  cwd: demo,
  stdio: "inherit",
  env: { ...process.env, CGO_ENABLED: "0" },
});
if (build.error) throw build.error;
if (build.status !== 0) process.exit(build.status ?? 1);

const dist = join(demo, "dist/js-wasm");
const wasm = join(dist, "goi-docs-demo.wasm");
if (!existsSync(wasm)) throw new Error(`missing build output: ${wasm}`);
mkdirSync(out, { recursive: true });
const gz = gzipSync(readFileSync(wasm), { level: 9 });
writeFileSync(join(out, "goi.wasm.gz"), gz);
writeFileSync(join(out, "wasm_exec.js"), readFileSync(join(dist, "wasm_exec.js")));
console.log(`wasm: ${(gz.length / 1024 / 1024).toFixed(1)} MiB gzip -> public/wasm/components/goi.wasm.gz`);

// ---- 3. point the component pages at the live demo

for (const [slug, title] of titles) {
  if (keepScreenshots.has(slug)) continue;
  if (!demos.has(slug)) continue;
  syncPage(join(components, slug + ".md"), slug, title);
}
console.log(`docs: updated ${demos.size} component pages`);
