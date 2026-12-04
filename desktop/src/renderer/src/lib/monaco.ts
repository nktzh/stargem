import * as monaco from "monaco-editor";
import EditorWorker from "monaco-editor/editor/editor.worker?worker";
import JsonWorker from "monaco-editor/language/json/json.worker?worker";
import CssWorker from "monaco-editor/language/css/css.worker?worker";
import HtmlWorker from "monaco-editor/language/html/html.worker?worker";
import TsWorker from "monaco-editor/language/typescript/ts.worker?worker";

self.MonacoEnvironment = {
  getWorker(_id: string, label: string) {
    if (label === "json") return new JsonWorker();
    if (label === "css" || label === "scss" || label === "less") return new CssWorker();
    if (label === "html" || label === "handlebars" || label === "razor") return new HtmlWorker();
    if (label === "typescript" || label === "javascript") return new TsWorker();
    return new EditorWorker();
  },
};

monaco.editor.defineTheme("stargem", {
  base: "vs-dark",
  inherit: true,
  rules: [
    { token: "", foreground: "E5E3ED" },
    { token: "comment", foreground: "8F8DA8", fontStyle: "italic" },
    { token: "keyword", foreground: "C3A6F5" },
    { token: "string", foreground: "A6DCB4" },
    { token: "number", foreground: "F2CB8C" },
    { token: "type", foreground: "F2CB8C" },
    { token: "type.identifier", foreground: "F2CB8C" },
    { token: "identifier", foreground: "E5E3ED" },
    { token: "delimiter", foreground: "AAA8BB" },
    { token: "tag", foreground: "8FC4F5" },
    { token: "attribute.name", foreground: "F2A7BC" },
    { token: "attribute.value", foreground: "A6DCB4" },
    { token: "key", foreground: "8FC4F5" },
    { token: "string.key.json", foreground: "8FC4F5" },
    { token: "string.value.json", foreground: "A6DCB4" },
  ],
  colors: {
    "editor.background": "#14141F",
    "editor.foreground": "#E5E3ED",
    "editor.lineHighlightBackground": "#1B1B28",
    "editor.lineHighlightBorder": "#00000000",
    "editorLineNumber.foreground": "#77758F",
    "editorLineNumber.activeForeground": "#E5E3ED",
    "editorCursor.foreground": "#E5E3ED",
    "editor.selectionBackground": "#343449",
    "editor.inactiveSelectionBackground": "#2A2A3C",
    "editorIndentGuide.background1": "#222232",
    "editorIndentGuide.activeBackground1": "#343449",
    "editorWhitespace.foreground": "#343449",
    "editorGutter.background": "#14141F",
    "editorWidget.background": "#14141F",
    "editorWidget.border": "#343449",
    "editorSuggestWidget.background": "#14141F",
    "editorSuggestWidget.border": "#343449",
    "editorSuggestWidget.selectedBackground": "#343449",
    "editorHoverWidget.background": "#14141F",
    "editorHoverWidget.border": "#343449",
    "input.background": "#090910",
    "input.border": "#343449",
    focusBorder: "#AAA8BB",
    "scrollbarSlider.background": "#34344988",
    "scrollbarSlider.hoverBackground": "#343449",
    "scrollbarSlider.activeBackground": "#514F6D",
    "diffEditor.insertedTextBackground": "#A6DCB420",
    "diffEditor.removedTextBackground": "#F2A7BC20",
    "diffEditor.insertedLineBackground": "#34344966",
    "diffEditor.removedLineBackground": "#22223299",
    "minimap.background": "#14141F",
  },
});

export const editorOptions: monaco.editor.IStandaloneEditorConstructionOptions = {
  theme: "stargem",
  fontFamily: "Geist Mono, monospace",
  fontSize: 13.5,
  lineHeight: 22,
  fontLigatures: false,
  automaticLayout: true,
  minimap: { enabled: false },
  scrollBeyondLastLine: false,
  renderLineHighlight: "all",
  padding: { top: 8 },
  smoothScrolling: true,
  cursorBlinking: "smooth",
  tabSize: 2,
  scrollbar: { verticalScrollbarSize: 10, horizontalScrollbarSize: 10 },
};

export { monaco };
