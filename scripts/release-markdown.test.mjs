import assert from "node:assert/strict";
import { test } from "node:test";
import { readFile } from "node:fs/promises";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";

// Render the actual TSX component using the project's existing TS compiler.
const source = await readFile(new URL("../src/components/release-markdown.tsx", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext },
}).outputText.replace(/from "([^"]+)"/g, (_, name) => `from "${import.meta.resolve(name)}"`);
const { ReleaseMarkdown } = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`);
const baseUrl = "https://github.com/uwaserver/uwas/blob/abc123/";

test("repository markdown renders headings, code and tables, with pinned relative links", () => {
  const html = renderToStaticMarkup(createElement(ReleaseMarkdown, {
    baseUrl,
    markdown: "# Heading\n\n### Fixed\n\n- **Worker** `status`\n\n| Key | Value |\n| --- | --- |\n| a | b |\n\n[Upgrade](UPGRADING.md)",
  }));
  assert.match(html, /<h3>Heading<\/h3>/);
  assert.ok(!html.includes("<h1>"));
  assert.match(html, /<strong>Worker<\/strong>/);
  assert.match(html, /<table>/);
  assert.ok(html.includes(`${baseUrl}UPGRADING.md`));
});

test("raw HTML, remote images and unsafe or malformed URLs cannot become active content", () => {
  const html = renderToStaticMarkup(createElement(ReleaseMarkdown, {
    baseUrl,
    markdown: '<script>alert(1)</script>\n\n<img src="x" onerror="alert(1)">\n\n[bad](javascript:alert)\n\n![tracking](https://example.com/pixel.png)\n\n[malformed](http://[)',
  }));
  assert.ok(!html.includes("<script"));
  assert.ok(!html.includes("<img"));
  assert.ok(!html.includes("javascript:"));
  assert.ok(!html.includes("onerror="));
});
