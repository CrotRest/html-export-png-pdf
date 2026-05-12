---
name: html-export-png-pdf
description: Export HTML figures, especially HTML pages with inline SVG, to crisp high-resolution PNG and true vector PDF for papers, slides, or reports. Use this skill whenever user asks to convert HTML to PNG/PDF, says exported PDF/PNG looks blurry, needs vector-safe figure export, or wants browser-rendered diagrams saved cleanly instead of rasterized by macOS preview/sips.
---

# HTML Export PNG/PDF

Use this skill for browser-rendered figures that must survive zooming, paper submission, or slide enlargement without becoming blurry.

Typical cases:
- HTML with inline SVG workflow figure
- local standalone HTML diagram
- browser-rendered chart/dashboard snapshot that must become PNG and PDF
- user says existing export is blurry, fuzzy, low-res, or "PDF is not vector"

## Core rule

Do not trust macOS `sips` or Preview-based SVG→PDF export for publication figures. It often rasterizes SVG and wraps low-resolution bitmap inside PDF. That produces blurry PDF on zoom.

## Goal

Produce both:
1. high-resolution PNG, usually 3x or 4x scale
2. vector PDF whenever browser pipeline preserves text/paths/fonts as vector objects

If vector PDF cannot be guaranteed with available tools, say so clearly and explain fallback.

## First move

Inspect before exporting.

Check:
1. input file path
2. whether figure is HTML with inline SVG
3. available export tools
4. whether existing output is rasterized

Useful checks:
- `file <path>`
- `sips -g pixelWidth -g pixelHeight -g dpiWidth -g dpiHeight <png>`
- `strings <pdf> | grep -E '/Subtype /Image|/Image|/XObject|/Font' | head -50`

Interpretation:
- PNG at `960x1340` or similar CSS-native size is often too small for paper/PPT use
- PDF containing single big `/Subtype /Image` is raster-wrapped PDF, not good vector export
- PDF containing `/Font` and no dominant image object is usually much better

## Tool priority

Prefer these routes in order.

### Route A — Playwright / Chromium

Best general route for local HTML.

Use when:
- HTML must render exactly like browser view
- inline SVG present
- no Inkscape/rsvg-convert/CairoSVG available

Strengths:
- browser-faithful rendering
- easy high-res PNG
- PDF often preserves vector text/paths better than macOS preview pipeline

Workflow:
1. Ensure `npx playwright` works.
2. If Chromium runtime missing, run `npx playwright install chromium`.
3. Use bundled helper script `scripts/export_html_svg.js`.
4. Export PNG from SVG element screenshot at device scale factor 4.
5. Export PDF from page with page size matched to SVG bounding box.
6. Validate outputs.

### Route B — Inkscape

Use when installed and input can be extracted to standalone SVG. Strong route for vector PDF.

### Route C — rsvg-convert

Good if installed. Often reliable for SVG→PDF/PNG.

### Route D — CairoSVG

Good Python fallback if installed.

## Playwright route details

Bundled helper:
- `scripts/export_html_svg.js`

Expected invocation:

```bash
node "$HOME/.claude/skills/html-export-png-pdf/scripts/export_html_svg.js" \
  --html "/absolute/path/to/input.html" \
  --png "/absolute/path/to/output_4x.png" \
  --pdf "/absolute/path/to/output_vector.pdf" \
  --selector "svg" \
  --scale 4 \
  --viewport-width 1100 \
  --viewport-height 1500 \
  --pad 48
```

If `playwright` module not found:
1. run `npx playwright --version`
2. run `npx playwright install chromium`
3. rerun helper; bundled script auto-searches common npx/global module paths
4. if still failing, inspect exact error and fall back to Inkscape / rsvg-convert / CairoSVG

Why helper exists:
- Playwright CLI `screenshot` and `pdf` are useful but less controllable together
- helper exports both files from same render state
- helper crops PNG to target SVG element and sizes PDF to bounding box

## Output naming

Default good names:
- `*_export_4x.png`
- `*_export_vector.pdf`

Do not overwrite older low-quality exports unless user asks.

## Source tweaks for export stability

If HTML has inline SVG and export tool struggles with sizing, add explicit SVG size only if needed.

Example stable SVG tag:

```html
<svg width="960" height="1340" viewBox="0 0 960 1340" xmlns="http://www.w3.org/2000/svg">
```

Only do this when it fixes export reliability. Do not change layout or aspect ratio.

## Validation checklist

After export, always verify.

### PNG

Run:

```bash
sips -g pixelWidth -g pixelHeight -g dpiWidth -g dpiHeight "/path/to/output.png"
```

Pass conditions:
- width/height are much larger than source CSS size
- for 960×1340 source, 4x export should be around 3840×5360 or larger
- do not care much about 72 dpi metadata; actual pixel count matters more

### PDF

Run:

```bash
strings "/path/to/output.pdf" | grep -E '/Subtype /Image|/Image|/XObject|/Font' | head -50
```

Pass conditions:
- no evidence that whole figure is single large bitmap
- presence of `/Font` is good sign
- absence of dominant `/Subtype /Image` is good sign

If available, also use:

```bash
pdfimages -list "/path/to/output.pdf"
pdffonts "/path/to/output.pdf"
```

Red flags:
- single image roughly same dimensions as HTML viewport or source SVG
- no font objects
- PDF file behaves like screenshot wrapper

## What to tell user

Report briefly:
- route used
- PNG pixel dimensions
- whether PDF passed non-raster check
- output paths
- any remaining limitation, especially if no visual preview performed

## Failure handling

If Playwright route fails:
1. report exact error
2. try Inkscape / rsvg-convert / CairoSVG if available
3. if none available, explain what must be installed

If PDF still rasterizes:
- say browser pipeline in current environment did not preserve vector output
- recommend Inkscape or rsvg-convert next
- still keep high-res PNG if it passed

## Example user requests this skill should handle

- "把这个 html 图导成 png 和 pdf，别糊"
- "workflow export pdf looks blurry, find why and fix export"
- "save this inline svg html figure as publication-quality pdf"
- "turn this local html into high-res png and vector pdf"

## Important boundaries

- Prefer existing files over creating new project files
- Temporary helper files under `/tmp` are fine
- Do not install heavy dependencies unless needed and approved by tool policy
- Do not claim PDF is vector unless structural checks support it
