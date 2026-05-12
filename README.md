# html-export-png-pdf

Claude Code skill for exporting browser-rendered HTML figures to crisp high-resolution PNG and publication-safe PDF.

Best for:
- local HTML files with inline SVG
- workflow diagrams rendered in browser
- charts that look sharp on screen but blur after export
- paper, slide, and report figures that must survive zooming

## What this skill does

This skill helps Claude inspect an HTML figure, choose an export route, and validate output quality.

It prioritizes:
1. high-resolution PNG export, usually 3x or 4x scale
2. vector-safe PDF export when current toolchain preserves text and paths as vector objects
3. structural validation so raster-wrapped PDFs are not falsely claimed as vector

## Export strategy

Preferred routes:
1. Playwright / Chromium
2. Inkscape
3. rsvg-convert
4. CairoSVG

The bundled Playwright helper exports both PNG and PDF from the same rendered state and is especially useful for inline SVG HTML figures.

## Repository layout

- `SKILL.md` — skill prompt and operating rules
- `scripts/export_html_svg.js` — Playwright helper for exporting HTML/SVG to PNG and PDF

## Install

Copy this directory into your Claude Code skills folder:

```bash
mkdir -p "$HOME/.claude/skills"
cp -R html-export-png-pdf "$HOME/.claude/skills/"
```

Or clone directly into the skills directory:

```bash
git clone https://github.com/CrotRest/html-export-png-pdf.git "$HOME/.claude/skills/html-export-png-pdf"
```

Restart Claude Code if needed.

## Use

Ask Claude with requests like:
- "把这个 html 图导成 png 和 pdf，别糊"
- "workflow export pdf looks blurry, find why and fix export"
- "save this inline svg html figure as publication-quality pdf"
- "turn this local html into high-res png and vector pdf"

## Tooling notes

For Playwright route, make sure Node.js is available. If Chromium runtime is missing, Claude may need to run:

```bash
npx playwright install chromium
```

## Quality checks

This skill encourages validation after export:
- PNG dimensions via `sips`
- PDF structure via `strings`, `pdfimages`, or `pdffonts` when available

That helps distinguish true vector-like PDF output from PDFs that only wrap a large bitmap.

## Why this exists

macOS Preview and `sips` can produce blurry PDF exports from SVG/HTML workflows by rasterizing the figure first. This skill gives Claude a more reliable export path for publication and presentation work.
