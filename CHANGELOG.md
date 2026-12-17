# Change Log

## 0.10.0

* Migrate to Mermaid v13.
  * Update mermaid from `12.4.1` to `13.0.0`.
  * Bundle `@mermaid-js/mermaid-max` and its rendering plugins for offline previews.
  * Support diagram-specific layouts, including ELK, and hand-drawn rendering.
  * Support TeX math expressions and Font Awesome 6 Solid icons in SVG.
  * Preserve the existing preview theme and background colour settings.
  * Preserve the classic dark colour palette using `classic-dark`, the Trebuchet MS font stack and curved flowchart edges.
  * Improve the readability of multi-line error messages in the preview.

* Mermaid v13 compatibility.
  * Diagram layouts, spacing and image dimensions may differ from previous versions.
  * Respect margin settings defined in Mermaid diagrams and use Mermaid defaults when unspecified.
  * Use native SVG labels and disable HTML labels. Bold, italic, line breaks and math expressions remain supported. HTML elements such as `<table>` and `<div>` are displayed as text.
  * Use static colours to improve compatibility with standalone SVG viewers.
  * Maintain strict security settings and the existing 500-edge limit.

* Improve diagram margins and preview rendering.
  * Add an extra 10 px margin on all four sides of every diagram by default.
  * Add a **Disable extra margin** checkbox next to **Clipboard** to restore the original SVG bounds.
  * Apply the margin setting consistently to previews, exported images and clipboard copies.
  * Remember the margin setting until the preview panel is closed.
  * Remove the legacy SVG height adjustment from Mermaid previews.
  * Retain automatic SVG height adjustment only for MscGen previews to preserve the diagram's aspect ratio when resizing the preview panel.

* Update image export features.
  * Remove JPEG export. The previous JPEG button saved PNG data with a `.jpg` extension.
  * Retain the following export options.
    * **PNG** – Save a PNG image without the preview background.
    * **PNG\*** – Save a PNG image with the preview background.
    * **SVG** – Save the diagram as an SVG image.
    * **Clipboard** – Copy a PNG image without the preview background.
  * Improve toolbar tooltips.

* Update dependencies and resolve vulnerabilities.
  * Update elkjs from `0.12.1` to `0.12.0` to match the Mermaid v13 ELK plugin requirements.
  * Retain DOMPurify `3.5.1` in the renderer bundle.
  * Update semver from `7.7.4` to `7.8.6`.
  * Confirm `npm audit` reports 0 vulnerabilities.

* Improve regression testing.
  * Add rendering tests for all bundled Mermaid sample diagrams.
  * Add regression tests for rendering plugins, diagram margins, preview settings and security restrictions.

* Package release artifact.
  * Generate `previewseqdiag-vscode-0.10.0.vsix`

* Prune obsolete root-level release artifacts.
  * Remove `previewseqdiag-vscode-0.9.0.vsix` and `previewseqdiag-vscode-0.9.1.vsix`, retaining `0.9.2` for the 0.9 release line.

## 0.9.2

* Update dependencies.
  * mermaid `12.3.0` to `12.4.1`
* Resolve dependency vulnerabilities.
  * cross-spawn `7.0.6` to `7.1.2`
  * dompurify `3.4.17` to `3.5.1`
  * minimatch `11.0.4` to `11.0.10`, including the private compatibility package and its upstream alias.
  * Update the bounded-pattern regression to verify explicit rejection of excessive glob expansion.
  * @isaacs/nonrecursive-glob-match `1.0.3` to `1.1.0`
  * terser `5.46.0` to `5.51.4`
  * Confirm `npm audit` reports 0 vulnerabilities.
* Include security policy documentation.
  * Add `SECURITY.md` with supported-version and private vulnerability-reporting guidance.
* Package release artifact.
  * Generate `previewseqdiag-vscode-0.9.2.vsix`

## 0.9.1

* Update dependencies.
  * mermaid `12.2.0` to `12.3.0`
  * elkjs `0.9.3` to `0.12.1` as a Mermaid dependency.
* Resolve the minimatch development-tooling vulnerability.
  * Replace minimatch `3.1.5` and `10.2.5` with patched `11.0.4` through a private, development-only compatibility package.
  * Forward matching to the audited upstream package while preserving the callable default and named exports required by CommonJS and ESM lint consumers.
  * Remove the obsolete brace-expansion overrides and exclude the compatibility package from the VSIX.
  * Add regression tests for lint file selection, ignore rules, Windows paths, legacy config matching, and bounded pattern expansion.
  * Confirm `npm audit` reports 0 vulnerabilities.
* Package release artifact.
  * Generate `previewseqdiag-vscode-0.9.1.vsix`

## 0.9.0

* Migrate to Mermaid v12.
  * mermaid `11.17.2` to `12.2.0`
  * Require VS Code `1.100.0` or later for the ES2024 renderer. Development builds require Node.js `22.12.0` or later.
  * Preserve the classic appearance, Dagre layout, and configured preview theme by default.
* Fix renderer security and initialization.
  * Build the offline Mermaid browser bundle from the audited dependencies instead of copying the upstream prebuilt bundle.
  * Include patched DOMPurify `3.4.17` and KaTeX `0.18.10` in the shipped renderer.
  * Load Mermaid before initialization and render explicitly with strict security settings.
  * Keep Mermaid/Mscgen source, preview settings, and download filenames from breaking out into executable HTML or JavaScript.
  * Add webview security regression tests.
* Resolve dependency vulnerabilities.
  * dompurify `3.4.16` to `3.4.17`
  * katex `0.16.47` to `0.18.10`
  * fast-uri `3.1.8` to `3.1.9`
  * serialize-javascript `7.0.5` to `7.1.4`
  * Confirm `npm audit` reports 0 vulnerabilities.
* Package release artifact.
  * Generate `previewseqdiag-vscode-0.9.0.vsix`
* Prune obsolete root-level release artifacts.
  * Remove `previewseqdiag-vscode-0.8.0.vsix` through `previewseqdiag-vscode-0.8.4.vsix`, retaining `0.8.5` for the 0.8 release line.

## 0.8.5

* Update dependencies.
  * Confirm mermaid is up to date at `11.17.2`, the latest compatible v11 release.
  * ts-loader `9.5.4` to `9.6.2`
* Resolve dependency vulnerabilities.
  * brace-expansion `1.1.18` to `1.1.21`, `5.0.9` to `5.0.12`
  * @humanfs/node `0.16.7` to `0.16.8`
  * baseline-browser-mapping `2.10.0` to `2.11.27`
  * browserslist `4.28.1` to `4.29.3`
  * dompurify `3.4.13` to `3.4.16`
  * fast-uri `3.1.5` to `3.1.8`
  * js-yaml `4.3.1` to `4.3.2`
  * Confirm `npm audit` reports 0 vulnerabilities.
* Package release artifact.
  * Generate `previewseqdiag-vscode-0.8.5.vsix`

## 0.8.4

* Update dependencies.
  * mermaid `11.17.0` to `11.17.2`
* Confirm dependency security status.
  * Confirm `npm audit` reports 0 vulnerabilities.
* Package release artifact.
  * Generate `previewseqdiag-vscode-0.8.4.vsix`

## 0.8.3

* Update dependencies.
  * mermaid `11.16.1` to `11.17.0`
  * @mermaid-js/parser `1.2.0` to `1.2.1`
  * Add fastdom `1.0.12` and strictdom `1.0.1` as Mermaid dependencies.
* Confirm dependency security status.
  * Confirm `npm audit` reports 0 vulnerabilities.
* Package release artifact.
  * Generate `previewseqdiag-vscode-0.8.3.vsix`

## 0.8.2

* Confirm Mermaid is up to date.
  * mermaid remains at `11.16.1`
* Confirm dependency security status.
  * Confirm `npm audit` reports 0 vulnerabilities.
* Package release artifact.
  * Generate `previewseqdiag-vscode-0.8.2.vsix`

## 0.8.1

* Update dependencies.
  * mermaid `11.16.0` to `11.16.1`
  * eslint `9.39.4` to `9.39.5`
  * @eslint/eslintrc `3.3.5` to `3.3.6`
  * @eslint/js `9.39.4` to `9.39.5`
  * ajv `6.14.0` to `6.15.0`
* Resolve dependency vulnerabilities.
  * brace-expansion `1.1.13` to `1.1.18`, `5.0.6` to `5.0.9`
  * dompurify `3.4.11` to `3.4.13`
  * fast-uri `3.1.2` to `3.1.5`
  * js-yaml `4.2.0` to `4.3.1`
  * Confirm `npm audit` reports 0 vulnerabilities.
* Package release artifact.
  * Generate `previewseqdiag-vscode-0.8.1.vsix`

## 0.8.0

* Update dependencies.
  * mermaid `11.15.0` to `11.16.0`
  * @mermaid-js/parser `1.1.1` to `1.2.0`
  * cytoscape `3.33.1` to `3.34.0`
  * dayjs `1.11.19` to `1.11.21`
  * katex `0.16.37` to `0.16.47`
* Resolve dependency vulnerabilities.
  * Confirm `npm audit` reports 0 vulnerabilities.
* Package release artifact.
  * Generate `previewseqdiag-vscode-0.8.0.vsix`
* Prune obsolete root-level release artifacts.
  * Remove `previewseqdiag-vscode-0.7.0.vsix`

## 0.7.1

* Update dependencies.
  * Confirm mermaid is up to date at `11.15.0`
* Resolve dependency vulnerabilities.
  * dompurify `3.4.1` to `3.4.11`
  * brace-expansion `5.0.5` to `5.0.6`
  * js-yaml `4.1.1` to `4.2.0`
  * Confirm `npm audit` reports 0 vulnerabilities.
* Package release artifact.
  * Generate `previewseqdiag-vscode-0.7.1.vsix`

## 0.7.0

* Update dependencies.
  * mermaid `11.14.0` to `11.15.0`
  * @mermaid-js/parser `1.1.0` to `1.1.1`
* Resolve dependency vulnerabilities.
  * Confirm `npm audit` reports 0 vulnerabilities.
* Package release artifact.
  * Generate `previewseqdiag-vscode-0.7.0.vsix`

## 0.6.5

* Update dependencies.
  * Confirm mermaid is up to date at `11.14.0`
* Fix dependency vulnerabilities.
  * fast-uri `3.1.0` to `3.1.2`
* Package release artifact.
  * Generate `previewseqdiag-vscode-0.6.5.vsix`

## 0.6.4

* Fix dependency vulnerabilities.
  * dompurify `3.3.2` to `3.4.1`
  * lodash-es `4.17.23` to `4.18.1`
  * langium `4.2.1` to `4.2.2`
  * chevrotain and @chevrotain packages `11.1.2` to `12.0.0`
  * chevrotain-allstar `0.3.1` to `0.4.1`
  * uuid `11.1.0` to `14.0.0`
* Package release artifact.
  * Generate `previewseqdiag-vscode-0.6.4.vsix`

## 0.6.3

* Update dependencies.
  * mermaid `11.13.0` to `11.14.0`
  * @typescript-eslint/eslint-plugin `8.56.1` to `8.58.0`
  * @typescript-eslint/parser `8.56.1` to `8.58.0`
* Fix dependency vulnerabilities.
  * serialize-javascript `7.0.4` to `7.0.5`
  * brace-expansion `1.1.12` to `1.1.13`, `5.0.4` to `5.0.5`
* Package release artifact.
  * Generate `previewseqdiag-vscode-0.6.3.vsix`

## 0.6.2

* Fix dependency vulnerabilities.
  * flatted `3.3.4` to `3.4.2`
  * picomatch `2.3.1` to `2.3.2`, `4.0.3` to `4.0.4`

## 0.6.1

* Update dependencies.
  * mermaid `11.12.3` to `11.13.0`

## 0.6.0

* Update dependencies.
  * mermaid `11.2.1` to `11.12.3`
  * typescript `4.9.4` to `5.9.3`
* Fix dependency vulnerabilities.
  * Update build toolchain dependencies to current secure versions.
  * Remove unused test and build-only packages that were pulling vulnerable transitive modules.
  * Migrate ESLint configuration to `eslint.config.js` for ESLint v9.
* Simplify structure for maintenance.
  * Replace `TextDocumentContentProvider`-style indirection with direct webview rendering.
  * Remove shared hidden state from snippet generation and pass preview context explicitly.
  * Replace `Rx`-based debounce with a native timer-based implementation.
  * Apply Mermaid fixed theme configuration during initialization.
* Add maintainable unit tests.
  * Add `node:test` coverage for preview logic and Mermaid import expansion.
  * Add `npm test` script and align TypeScript compiler libs for test compilation.

## 0.5.2

* Support for Mermaid v11 syntax.
* Update dependencies.
  * mermaid `10.9.1` from `11.2.1`
  * mscgenjs `7.0.0` from `7.0.2`
  * mscgenjs-inpage `4.0.5` from `5.0.1`
  * Update for NPM package vulnerabilities.

## 0.5.1

* Update dependencies.
  * mermaid `10.3.1` from `10.9.1`
  * mscgenjs `6.0.2` from `7.0.0`
  * Update for NPM package vulnerabilities.

## 0.5.0

* Support for Mermaid v10 syntax.
* Update dependencies.
  * mermaid `10.3.1` from `9.3.0`
  * Update for NPM package vulnerabilities.

## 0.4.3

* Update dependencies.
  * mermaid `9.3.0` from `9.2.2`

## 0.4.2

* Update dependencies.
  * mermaid `9.2.2` from `9.1.3`
  * and more...(webpack, typescript and for devs)

## 0.4.1

* Update dependencies.
  * mermaid `9.1.3` from `8.14.0`

## 0.4.0

* Add new features.
  * Save image as PNG/PNG*/JPG/SVG, Copy to Clpboard (PNG)
    * PNG*: The SVG data generated by mermaid's library does not include a background color. The 'PNG*' button to generate a PNG image with a specified background color as you see it.
* Force removal of unexpected vertical margins generated by mermaid and mscgen Preview libraries.
  * ref: https://github.com/mermaid-js/mermaid/issues/1758
* Update dependencies.
  * mermaid `8.14.0` from `8.13.8`
  * mscgenjs-inpage `4.0.4` from `3.0.3`
  * etc.

## 0.3.2

* Update dependencies.
  * mermaid `8.13.8` from `8.9.2`
  * mscgenjs `6.0.1` from `5.0.4`
  * mscgenjs-inpage `4.0.4` from `3.0.3`

## 0.3.0

* Bugfix: Support vscode ^1.54.0
* Refactoring: A great many things...
* Update dependencies.
  * mermaid `8.9.2` from `8.4.7`
  * mscgenjs `5.0.4` from `4.0.2`
  * etc.

## 0.2.4

* Update dependencies.
  * mermaid `8.4.7` from `8.4.4`
  * Thank you for PR, https://github.com/XavierBoubert
  * https://github.com/arichika/previewseqdiag-vscode/pull/22

## 0.2.3

* Bugfix: Webpack support was broken and fixed from 0.2.2.

## 0.2.2

* Change of link to official mermaid site.
  * Thank you for PR, https://github.com/silenti0  
  * https://github.com/arichika/previewseqdiag-vscode/pull/16  
* Update dependencies to latest.
  * `mermaid 8.4.4`, `mscgenjs 4.0.2`, `mscgenjs-inpage 2.0.12` .

## 0.2.1

* Update document. only...

## 0.2.0

* Support vscode ^1.33.0
* Update dependencies.

## 0.1.1

* Add Special feature.
  * In the `.mmd` file, it corresponds to the special notation of importing external files.
* Update latest modules.
  * `mermaid 8.0.0-rc.8`, `mscgenjs 1.15.2`, `mscgenjs-inpage 1.13.1` .

## 0.1.0

* Support metmaid preview on Mac.
  * In order to implement this function, I disabled the function of automatically selecting styles according to theme.
* Refactoring.
* Change configuration format.

## 0.0.1

* Initial release  
