const test = require('node:test');
const assert = require('node:assert/strict');
const Module = require('node:module');
const vm = require('node:vm');

const settings = {};
const vscodeMock = {
  Uri: { file: (fileName) => fileName },
  workspace: {
    getConfiguration: () => ({ get: (key) => settings[key] }),
  },
};

// The extension host provides vscode at runtime; these tests exercise the real
// HTML generators without requiring a running VS Code instance.
const originalLoad = Module._load;
let MermaidCodeSnippet;
let MscgenCodeSnippet;
let Misc;
try {
  Module._load = function(request, parent, isMain) {
    return request === 'vscode'
      ? vscodeMock
      : originalLoad.call(this, request, parent, isMain);
  };
  ({ MermaidCodeSnippet } = require('../out/mermaidCodeSnippet.js'));
  ({ MscgenCodeSnippet } = require('../out/mscgenCodeSnippet.js'));
  ({ Misc } = require('../out/misc.js'));
} finally {
  Module._load = originalLoad;
}

const {
  getDownloadBaseName,
  serializeForInlineScript,
} = require('../out/previewLogic.js');

const webview = {
  cspSource: 'https://webview.example.test',
  asWebviewUri: () => 'https://webview.example.test/mermaid.min.js',
};

function scriptsIn(html) {
  return [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)]
    .map((match) => ({ attributes: match[1], source: match[2], offset: match.index }));
}

function mockSvg(viewBox, dimensions) {
  const attrs = { viewBox, ...dimensions };
  return {
    style: {},
    getAttribute: name => attrs[name] ?? null,
    setAttribute: (name, value) => { attrs[name] = String(value); },
    viewBox: {
      get baseVal() {
        const [x, y, width, height] = attrs.viewBox.split(' ').map(Number);
        return { x, y, width, height };
      },
    },
  };
}

function mockMarginCheckbox() {
  return {
    parentElement: { hidden: true },
    checked: false,
    addEventListener(event, listener) {
      assert.equal(event, 'change');
      this.change = listener;
    },
    click() {
      this.checked = !this.checked;
      this.change();
    },
  };
}

async function runPreviewScripts(html, overrides = {}, svg = null, state = {}) {
  const checkbox = mockMarginCheckbox();
  const source = { textContent: '' };
  let notify;
  const container = {
    textContent: '',
    style: {},
    querySelector: selector => {
      assert.equal(selector, 'svg');
      return svg;
    },
  };
  const calls = [];
  const context = vm.createContext({
    acquireVsCodeApi: () => ({
      getState: () => state,
      setState: next => { state = next; },
    }),
    document: {
      getElementById: id => ({
        'psd-disable-margin': checkbox,
        'mermaid-preview': container,
        'mscgen-source': source,
      })[id],
      querySelector(selector) {
        assert.equal(selector, '.psd-svg-container');
        return container;
      },
    },
    MutationObserver: class {
      constructor(callback) { this.callback = callback; }
      observe(target, options) {
        assert.equal(target, container);
        assert.ok(options.childList && options.subtree);
        assert.ok(options.attributeFilter.includes('viewBox'));
        notify = this.callback;
      }
    },
    mermaid: {
      initialize: (config) => calls.push({ method: 'initialize', config }),
      run: (options) => {
        calls.push({ method: 'run', options, text: container.textContent });
        return Promise.resolve();
      },
      ...overrides,
    },
    console,
  });
  for (const script of scriptsIn(html)) {
    if (!/\bsrc\s*=|\btype\s*=\s*["']text\/x-/i.test(script.attributes)) {
      await vm.runInContext(script.source, context);
    }
  }
  return {
    container, source, calls, context, checkbox,
    getState: () => state,
    render(nextSvg) { svg = nextSvg; notify(); },
  };
}

async function createMermaidHtml(source, backgroundColor = '#ffffff') {
  settings['mermaid.fixedStyle'] = 'forest';
  settings['mermaid.fixedBackgroundColor'] = backgroundColor;
  return MermaidCodeSnippet.instance.createCodeSnippet({
    document: {
      fileName: 'C:\\workspace\\diagram.mmd',
      uri: { fsPath: 'C:\\workspace\\diagram.mmd' },
      getText: () => source,
    },
    extensionPath: 'C:\\extension',
    webview,
  });
}

test('inline script data cannot terminate its script and roundtrips exactly', () => {
  const value = {
    text: '</ScRiPt><img src=x onerror="globalThis.__injected=true"> & \u2028\u2029',
    quoted: '"\\\n\r',
  };
  const serialized = serializeForInlineScript(value);
  assert.doesNotMatch(serialized, /[<>&\u2028\u2029]/);
  assert.deepEqual(JSON.parse(serialized), value);
});

test('Mermaid receives literal diagram text after its classic bundle loads', async () => {
  const source = 'sequenceDiagram\nAlice->>Bob: A & B <br/> C < D';
  const html = await createMermaidHtml(source);
  const scripts = scriptsIn(html);
  const bundle = scripts.find((script) => /\bsrc\s*=/.test(script.attributes));
  const initialization = scripts.find((script) => /mermaid\.initialize/.test(script.source));
  assert.ok(bundle, 'the browser bundle must be included');
  assert.ok(initialization, 'the renderer must be initialized');
  assert.ok(bundle.offset < initialization.offset, 'initialization must follow bundle loading');
  assert.doesNotMatch(bundle.attributes, /\btype\s*=\s*["']module["']/i);

  const { container, calls, checkbox } = await runPreviewScripts(html);
  assert.equal(checkbox.parentElement.hidden, true);
  assert.equal(container.textContent, source);
  assert.equal(container.style.backgroundColor, '#ffffff');
  assert.deepEqual(calls.map((call) => call.method), ['initialize', 'run']);
  assert.equal(calls[0].config.securityLevel, 'strict');
  assert.equal(calls[0].config.htmlLabels, false);
  assert.equal(calls[0].config.startOnLoad, false);
  assert.equal(calls[0].config.theme, 'forest');
  assert.equal(calls[1].options.nodes[0], container);
  assert.equal(calls[1].text, source);
  assert.equal(container.style.visibility, 'visible');
});

test('Mermaid margins preserve responsive sizing and the panel setting across diagrams', async () => {
  const html = await createMermaidHtml('sankey\nA,B,1');
  const responsive = mockSvg('0 0 600 407', { width: '100%' });
  responsive.style.maxWidth = '600px';
  const { checkbox, getState } = await runPreviewScripts(html, {}, responsive);
  assert.equal(checkbox.parentElement.hidden, false);
  assert.equal(checkbox.checked, false);
  assert.equal(responsive.getAttribute('viewBox'), '-10 -10 620 427');
  assert.equal(responsive.getAttribute('width'), '100%');
  assert.equal(responsive.getAttribute('height'), null);
  assert.equal(responsive.style.maxWidth, '620px');
  checkbox.click();
  assert.equal(responsive.getAttribute('viewBox'), '0 0 600 407');
  assert.equal(responsive.style.maxWidth, '600px');
  assert.equal(responsive.getAttribute('width'), '100%');
  assert.equal(responsive.getAttribute('height'), null);
  assert.equal(getState().disableExtraMargin, true);

  const fixed = mockSvg('-120.25 -8.5 266 129', { width: '266', height: '129' });
  const sequence = await createMermaidHtml('sequenceDiagram\nAlice->>Bob: Hello');
  const refreshed = await runPreviewScripts(sequence, {}, fixed, getState());
  assert.equal(refreshed.checkbox.checked, true);
  assert.equal(fixed.getAttribute('viewBox'), '-120.25 -8.5 266 129');
  for (let i = 0; i < 3; i++) {
    refreshed.checkbox.click();
    assert.equal(fixed.getAttribute('viewBox'), '-130.25 -18.5 286 149');
    assert.equal(fixed.getAttribute('width'), '286');
    assert.equal(fixed.getAttribute('height'), '149');
    refreshed.checkbox.click();
    assert.equal(fixed.getAttribute('viewBox'), '-120.25 -8.5 266 129');
    assert.equal(fixed.getAttribute('width'), '266');
    assert.equal(fixed.getAttribute('height'), '129');
  }
});

test('the shared control handles late viewBox sizing and replacement without stacking margins', async () => {
  const html = await createMermaidHtml('flowchart LR\nA --> B');
  const { checkbox, render } = await runPreviewScripts(html);
  const first = mockSvg('0 0 0 0');
  render(first);
  assert.equal(checkbox.parentElement.hidden, true);
  first.setAttribute('viewBox', '-8 -8 120 80');
  render(first);
  render(first); // The observer sees the viewBox change caused by the margin itself.
  assert.equal(checkbox.parentElement.hidden, false);
  assert.equal(first.getAttribute('viewBox'), '-18 -18 140 100');
  checkbox.click();
  const second = mockSvg('2 4 100 150');
  render(second);
  assert.equal(second.getAttribute('viewBox'), '2 4 100 150');
  checkbox.click();
  assert.equal(second.getAttribute('viewBox'), '-8 -6 120 170');
  assert.equal(first.getAttribute('viewBox'), '-8 -8 120 80');
  render(null);
  assert.equal(checkbox.parentElement.hidden, true);
});

test('Mermaid initialization and rendering failures show multi-line errors as text', async () => {
  const html = await createMermaidHtml('invalid');
  const error = new Error('line 1\n<img src=x onerror="globalThis.__injected=true">');
  for (const overrides of [
    { initialize() { throw error; } },
    { run: () => Promise.reject(error) },
  ]) {
    const { container } = await runPreviewScripts(html, overrides);
    assert.equal(container.style.visibility, 'visible');
    assert.equal(container.style.whiteSpace, 'pre-wrap');
    assert.equal(container.textContent, String(error));
  }
});

test('hostile Mermaid text and background settings stay data rather than markup or code', async () => {
  const source = 'sequenceDiagram\nAlice->>Bob: </script><script>globalThis.__injected=true</script>'
    + '</div><img src=x onerror="globalThis.__injected=true"> & \u2028\u2029';
  const background = 'red"><img src=x onerror="globalThis.__injected=true">';
  const html = await createMermaidHtml(source, background);
  assert.doesNotMatch(html, /<img\b/i);
  assert.doesNotMatch(html, /<script>globalThis\.__injected/i);

  const { container, context } = await runPreviewScripts(html);
  assert.equal(container.textContent, source);
  assert.equal(container.style.backgroundColor, background);
  assert.equal(context.__injected, undefined);
});

test('the extra margin checkbox follows Clipboard and stays hidden until a diagram renders', () => {
  const html = Misc.getFormattedHtml('', '', webview, 'sample.mmd');
  const labels = [...html.matchAll(/<a class="psd-button"[^>]*>([^<]+)<\/a>/g)];
  assert.deepEqual(labels.map(match => match[1]), ['PNG', 'PNG*', 'SVG', 'Clipboard']);
  assert.match(html, /Clipboard<\/a>\s*<label[^>]* hidden[^>]*>\s*<input type="checkbox" id="psd-disable-margin">/);
  assert.match(html, /<label class="psd-margin-toggle"[^>]*title="A 10 px margin is added on all sides by default\. Check this box to remove it\."/);
  assert.doesNotMatch(html, /jpe?g/i);
});

test('SVG downloads use the displayed bounds and keep JavaScript syntax in filenames literal', async () => {
  const sourceFileName = 'C:\\workspace\\diagram";globalThis.__injected=true;var ignored=".mmd';
  const html = Misc.getFormattedHtml('', '', webview, sourceFileName);
  const downloads = [];
  const svg = mockSvg('0 0 48 90');
  const { context, checkbox } = await runPreviewScripts(html, {}, svg);
  context.document.createElement = () => ({
    setAttribute: (name, value) => {
      if (name === 'download') downloads.push(value);
    },
    dispatchEvent: () => {},
  });
  const boxes = [];
  context.XMLSerializer = class {
    serializeToString(element) {
      assert.equal(element, svg);
      boxes.push(element.getAttribute('viewBox'));
      return '<svg xmlns="http://www.w3.org/2000/svg"/>';
    }
  };
  context.MouseEvent = class {};
  context.saveSvg();
  checkbox.click();
  context.saveSvg();
  assert.deepEqual(boxes, ['-10 -10 68 110', '0 0 48 90']);
  assert.equal(context.__injected, undefined);
  assert.deepEqual(downloads, Array(2).fill(getDownloadBaseName(sourceFileName) + '.svg'));
});

function createMscgenHtml(source, languageId = 'mscgen') {
  return MscgenCodeSnippet.instance.createCodeSnippet({
    document: {
      languageId,
      fileName: 'C:\\workspace\\diagram.msc',
      getText: () => source,
    },
    extensionPath: 'C:\\extension',
    webview,
  });
}

test('only MscGen forces automatic SVG height in stretch and fixed previews', async () => {
  const heightRule = /height:\s*auto\s*!important/;
  assert.doesNotMatch(await createMermaidHtml('flowchart LR\nA --> B'), heightRule);
  for (const languageId of ['msgenny', 'xu']) {
    assert.doesNotMatch(await createMscgenHtml('a,b; a->b;', languageId), heightRule);
  }
  try {
    for (const alignment of ['stretch', 'fixed']) {
      settings['mscgen.horizontalAlignment'] = alignment;
      const html = await createMscgenHtml('msc { a,b; a->b; }');
      const rule = html.match(/\.psd-svg-container svg\s*\{([^}]+)\}/)[1];
      assert.match(rule, heightRule);
      assert.equal(/width:\s*100%/.test(rule), alignment === 'stretch');
    }
  } finally {
    delete settings['mscgen.horizontalAlignment'];
  }
});

for (const languageId of ['mscgen', 'msgenny', 'xu']) {
  test(languageId + ' uses the same 10 px margin after asynchronous rendering', async () => {
    const html = await createMscgenHtml('a,b; a->b;', languageId);
    assert.ok(html.includes('type="text/x-' + languageId + '"'));
    const { checkbox, render } = await runPreviewScripts(html);
    render(null); // The library inserts a marker before the SVG.
    const svg = mockSvg('0 0 976 882.4', { width: '976', height: '882.4' });
    render(svg);
    assert.equal(svg.getAttribute('viewBox'), '-10 -10 996 902.4');
    assert.equal(svg.getAttribute('width'), '996');
    assert.equal(svg.getAttribute('height'), '902.4');
    assert.equal(checkbox.parentElement.hidden, false);
    checkbox.click();
    assert.equal(svg.getAttribute('viewBox'), '0 0 976 882.4');
    assert.equal(svg.getAttribute('height'), '882.4');
    checkbox.click();
    assert.equal(svg.getAttribute('viewBox'), '-10 -10 996 902.4');
  });
}

test('Mscgen source cannot break out of its inert script element', async () => {
  const source = 'msc { a,b; a->b [label="</script><script>globalThis.__injected=true</script>'
    + '<img src=x onerror=globalThis.__injected=true>"]; }';
  const html = await createMscgenHtml(source);
  assert.doesNotMatch(html, /<img\b/i);
  assert.doesNotMatch(html, /<script>globalThis\.__injected/i);
  const scripts = scriptsIn(html);
  const dataScript = scripts.find((script) => /\btype\s*=\s*["']text\/x-mscgen["']/i.test(script.attributes));
  assert.ok(dataScript, 'the renderer must receive its expected data script type');
  assert.equal(dataScript.source.trim(), '', 'source must be assigned after HTML parsing');
  const bundle = scripts.find((script) => /\bsrc\s*=/.test(script.attributes));
  assert.match(bundle.attributes, /\bdefer\b/i);

  const { source: data, context } = await runPreviewScripts(html);
  assert.equal(data.textContent, source);
  assert.equal(context.__injected, undefined);
});
