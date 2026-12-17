'use strict';

import * as vscode from 'vscode';
import { getDownloadBaseName, serializeForInlineScript } from './previewLogic';

const extraMarginPx = 10;

export class Misc
{
    public static getFormattedHtml(head: string, body: string, webview: vscode.Webview, sourceFileName: string): string
    {
        const fileName = serializeForInlineScript(getDownloadBaseName(sourceFileName));

        return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8">`
            + `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data: blob: ${webview.cspSource} https:; script-src 'self' 'unsafe-inline' ${webview.cspSource} vscode-resource:; style-src 'self' 'unsafe-inline' ${webview.cspSource} vscode-resource: https:;" />`
            + head
            + `<style>
            a.psd-button {
                display: inline-block;
                cursor:pointer;
                padding: 1px 6px;
                border: 1px solid #999;
                border-radius: 3px;
                background-color: transparent;
                color: revert;
                font-weight: normal;
                font-size: 0.6rem;
                text-decoration: none;
                width:60px;
                text-align:center;
                margin-right: 4px;
            }
            .psd-margin-toggle {
                white-space: nowrap;
                cursor: pointer;
                font-size: 0.75rem;
            }
            .psd-margin-toggle input {
                cursor: pointer;
                vertical-align: middle;
                accent-color: var(--vscode-focusBorder);
            }
            .clipping{
                animation-name:fadeInAnime;
                animation-duration:0.4s;
                animation-fill-mode:forwards;
                opacity:0;
            }
            @keyframes fadeInAnime{
                from {opacity: 0;}
                to {opacity: 1;}
            }
            </style>`
            + `</head><body>`
            + `<div style="margin:1px 0 3px 0; padding:0;user-select: none;">
            <a class="psd-button" onclick="savePng()" title="Save as PNG without the preview background">PNG</a>
            <a class="psd-button" onclick="savePng(true)" title="Save as PNG with the preview background">PNG*</a>
            <a class="psd-button" onclick="saveSvg()" title="Save as SVG">SVG</a>
            <a class="psd-button" onclick="savePng(false, true)" title="Copy PNG to the clipboard">Clipboard</a>
            <label class="psd-margin-toggle" hidden title="A ${extraMarginPx} px margin is added on all sides by default. Check this box to remove it.">
                <input type="checkbox" id="psd-disable-margin"> Disable extra margin
            </label>
            </div>`
            + body
            + `<script>
            const psdSvgContainer = document.querySelector(".psd-svg-container");
            let previewSvg = null;

            function createMarginUpdater(svg) {
                // Reuse the original bounds on every toggle, including fractional coordinates.
                const margin = ${extraMarginPx};
                const originalViewBox = svg.getAttribute("viewBox");
                const { x, y, width, height } = svg.viewBox.baseVal;
                const paddedWidth = width + 2 * margin;
                const paddedHeight = height + 2 * margin;
                const paddedViewBox = [x - margin, y - margin, paddedWidth, paddedHeight].join(" ");
                const maxWidth = svg.style.maxWidth;
                const fixedSizes = [
                    ["width", svg.getAttribute("width"), paddedWidth],
                    ["height", svg.getAttribute("height"), paddedHeight]
                ].filter(([, value]) => value && !value.endsWith("%"));

                return function updateMargin(off) {
                    svg.setAttribute("viewBox", off ? originalViewBox : paddedViewBox);
                    if (maxWidth) {
                        svg.style.maxWidth = off ? maxWidth : paddedWidth + "px";
                    }
                    for (const [name, original, padded] of fixedSizes) {
                        svg.setAttribute(name, off ? original : padded);
                    }
                };
            }

            function watchPreview(container) {
                const checkbox = document.getElementById("psd-disable-margin");
                const vscode = typeof acquireVsCodeApi === "function" ? acquireVsCodeApi() : undefined;
                let updateMargin;
                checkbox.checked = vscode?.getState()?.disableExtraMargin === true;
                checkbox.addEventListener("change", () => {
                    updateMargin?.(checkbox.checked);
                    vscode?.setState({ ...vscode.getState(), disableExtraMargin: checkbox.checked });
                });

                // Renderers may insert the root SVG later or replace it on redraw.
                function syncSvg() {
                    const svg = container.querySelector("svg");
                    if (svg === previewSvg) return;
                    const box = svg?.viewBox.baseVal;
                    previewSvg = box && box.width > 0 && box.height > 0 ? svg : null;
                    checkbox.parentElement.hidden = !previewSvg;
                    updateMargin = previewSvg ? createMarginUpdater(previewSvg) : undefined;
                    updateMargin?.(checkbox.checked);
                }
                const observer = new MutationObserver(syncSvg);
                observer.observe(container, { childList: true, subtree: true, attributeFilter: ["viewBox"] });
                syncSvg();
            }
            if (psdSvgContainer) watchPreview(psdSvgContainer);

            function downloadImage(url, extension){
                const a = document.createElement("a");
                a.href = url;
                a.setAttribute("download", ` + fileName + ` + extension);
                a.dispatchEvent(new MouseEvent("click"));
            }
            function saveSvg(){
                if (!previewSvg) return;
                const svgData = new XMLSerializer().serializeToString(previewSvg);
                downloadImage("data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgData), ".svg");
            }
            function savePng(withBackground = false, isClip = false){
                if (!previewSvg) return;
                var svgData = new XMLSerializer().serializeToString(previewSvg);
                var svgBc = psdSvgContainer.style.backgroundColor || "transparent";
                var canvas = document.createElement("canvas");
                var box = previewSvg.viewBox.baseVal;
                canvas.width = box.width;
                canvas.height = box.height;
                var ctx = canvas.getContext("2d");
                var image = new Image;
                image.onload = function(){
                    if(withBackground){
                        ctx.beginPath();
                        ctx.fillStyle = svgBc;
                        ctx.fillRect(0, 0, canvas.width, canvas.height);
                        ctx.closePath();
                    }
                    ctx.drawImage(image, 0, 0);
                    if(isClip){
                        psdSvgContainer.classList.add("clipping");
                        canvas.toBlob(blob => navigator.clipboard.write([new ClipboardItem({'image/png': blob})]));
                        setTimeout(function(){psdSvgContainer.classList.remove("clipping")},600);
                        return;
                    }
                    downloadImage(canvas.toDataURL("image/png"), ".png");
                }
                image.src = "data:image/svg+xml;charset=utf-8;base64," + btoa(unescape(encodeURIComponent(svgData))); 
            }
            </script></body></html>`;
    }
}
