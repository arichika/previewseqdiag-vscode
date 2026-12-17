'use strict';

import * as vscode from 'vscode';
import { CodeSnippetInterface, PreviewRenderContext } from './codeSnippetInterface';
import { Misc } from './misc';
import * as Path from 'path';
import { MscgenPreviewConfig, resolveMscgenPreviewConfig, serializeForInlineScript } from './previewLogic';


export class MscgenCodeSnippet implements CodeSnippetInterface
{
    private static _instance:MscgenCodeSnippet;

    private constructor() {}

    public static get instance():MscgenCodeSnippet
    {
        if (!this._instance){
            this._instance = new MscgenCodeSnippet();
        }
            
        return this._instance;
    }
    
    public async createCodeSnippet(context: PreviewRenderContext): Promise<string>
    {
        return this.previewSnippet(context, context.document.getText(), this.getConfig());
    }

    private getConfig(): MscgenPreviewConfig
    {
        const previewConfig = vscode.workspace.getConfiguration('previewSeqDiag');
        return resolveMscgenPreviewConfig(
            previewConfig.get<string>('mscgen.fixedNamedStyle'),
            previewConfig.get<string>('mscgen.horizontalAlignment'),
        );
    }

    private async previewSnippet(context: PreviewRenderContext, payLoad: string, config: MscgenPreviewConfig): Promise<string>
    {
        const jsPath = vscode.Uri.file(Path.join(context.extensionPath, 'dist', 'mscgenjs-inpage', 'mscgen-inpage.js'));
        const jsSrc = context.webview.asWebviewUri(jsPath);
        const svgWidth = config.horizontalAlignment === 'stretch' ? 'width: 100%;' : '';
        const svgHeight = context.document.languageId === 'mscgen' ? 'height: auto !important;' : '';
        return Misc.getFormattedHtml(
            `<script type="text/javascript">var mscgen_js_config = {};</script>
            <script src="${jsSrc}" defer></script>
            <style>.psd-svg-container svg { ${svgWidth} ${svgHeight} }</style>`,
            `<div class="psd-svg-container"><script
                    id="mscgen-source"
                    style="color:transparent;" 
                    type="text/x-${context.document.languageId}" 
                    data-named-style="${config.fixedNamedStyle}" 
                    data-regular-arc-text-vertical-alignment="above">
                </script>
                <script>
                    const source = document.getElementById('mscgen-source');
                    source.textContent = ${serializeForInlineScript(payLoad)};
                </script>
            </div>
            `,
            context.webview,
            context.document.fileName);
    }
}
