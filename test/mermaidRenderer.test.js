const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const { mermaidRendererOptions, resolveMermaidImports } = require('../out/previewLogic.js');

// Exercise the same module as webpack. Mermaid 13 can render SVG without a DOM.
async function renderer(style = 'forest') {
  const { default: mermaid } = await import('../src/mermaidRenderer.mjs');
  mermaid.initialize(mermaidRendererOptions(style));
  return mermaid;
}

test('Mermaid renders every bundled sample, including imports and mindmap icons', async () => {
  const mermaid = await renderer();
  const samples = path.join(__dirname, '..', 'sample');
  const read = file => fs.readFileSync(file, 'utf8');
  for (const name of fs.readdirSync(samples).filter(name => name.endsWith('.mmd'))) {
    const file = path.join(samples, name);
    const source = resolveMermaidImports(read(file), file, read);
    const { svg, width, height, warnings } = await mermaid.render('preview', source);
    assert.deepEqual(warnings, [], name);
    assert.ok(width > 0 && height > 0, name);
    assert.match(svg, /^<svg [^>]*viewBox=/, name);
    if (name === 'sample-mermaid-include.mmd') {
      assert.match(svg, /in Sub Hello John/);
    }
    if (name === 'sample-mermaid-mindmap.mmd') {
      assert.match(svg, /class="mindmap-icon"/);
      assert.doesNotMatch(svg, /fa-book/);
    }
  }
});

test('sequence margins follow Mermaid defaults and per-diagram settings', async () => {
  assert.equal(mermaidRendererOptions('forest').sequence, undefined);
  const mermaid = await renderer();
  const diagram = 'sequenceDiagram\nAlice->>Bob: Hello';
  const render = async (settings) => {
    const header = settings ? `---\nconfig:\n  sequence:\n    ${settings}\n---\n` : '';
    const { svg, warnings } = await mermaid.render('preview', header + diagram);
    assert.deepEqual(warnings, []);
    return svg.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
  };

  // Measure the diagram without margins so the test is independent of font metrics.
  const [left, top, width, height] = await render('diagramMarginX: 0\n    diagramMarginY: 0');
  assert.deepEqual([left, top], [0, 0]);
  for (const [settings, x, y] of [
    ['', 50, 10],
    ['diagramMarginX: 8', 8, 10],
    ['diagramMarginY: 5', 50, 5],
    ['diagramMarginX: 10\n    diagramMarginY: 5', 10, 5],
    ['diagramMarginX: 0', 0, 10],
    ['diagramMarginY: 0', 50, 0],
  ]) {
    assert.deepEqual(await render(settings), [left - x, top - y, width + 2 * x, height + 2 * y], settings);
  }
});

test('preview styles retain classic colours, fonts and curves in standalone SVG', async () => {
  const source = 'flowchart TD\nA --> B';
  for (const [style, colour] of [['forest', '#cde498'], ['neutral', '#eeeeee'], ['dark', '#1f2020']]) {
    const mermaid = await renderer(style);
    const { config } = await mermaid.prepare(source);
    assert.equal(config.flowchart.curve, 'basis');
    assert.equal(config.layout, 'layered');
    const { svg, warnings } = await mermaid.render('preview', source);
    assert.deepEqual(warnings, []);
    assert.ok(svg.includes('fill="' + colour + '"'), style);
    assert.match(svg, /font-family="[^"]*trebuchet ms/i);
    assert.doesNotMatch(svg, /var\(--mermaid-/);
  }
});

test('ELK, hand-drawn diagrams and TeX use the bundled v13 plugins', async () => {
  const mermaid = await renderer();
  for (const source of [
    'flowchart-elk TD\nA --> B',
    '---\nconfig:\n  layout: elk\n---\nflowchart TD\nA --> B',
  ]) {
    assert.equal((await mermaid.prepare(source)).config.layout, 'elk');
    assert.deepEqual((await mermaid.render('preview', source)).warnings, []);
  }
  const hand = '---\nconfig:\n  look: handDrawn\n---\nflowchart TD\nA --> B';
  assert.equal((await mermaid.prepare(hand)).config.handDrawn, true);
  assert.deepEqual((await mermaid.render('preview', hand)).warnings, []);
  const math = await mermaid.render('preview', 'flowchart LR\nA["$$x^2$$"] --> B');
  assert.deepEqual(math.warnings, []);
  assert.match(math.svg, /role="math"[^>]*><path/);
});

test('diagram settings cannot relax preview security or raise the v12 edge limit', async () => {
  const mermaid = await renderer();
  const header = '---\nconfig:\n  securityLevel: loose\n  htmlLabels: true\n  maxEdges: 900\n---\nflowchart TD\n';
  const { config } = await mermaid.prepare(header + 'A --> B');
  assert.equal(config.securityLevel, 'strict');
  assert.equal(config.html.labels, false);
  const edges = Array.from({ length: 501 }, (_, i) => 'A --> B' + i);
  await assert.rejects(mermaid.render('preview', header + edges.join('\n')), { code: 'LIMIT' });
});
