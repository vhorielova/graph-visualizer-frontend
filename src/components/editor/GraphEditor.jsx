import Editor from "@monaco-editor/react";

export default function GraphEditor({ value, onChange }) {
    return (
        <div className="h-[620px] xl:h-[720px] font-[Manrope]">

            {/* Editor container */}
            <div
                className="
          relative h-full overflow-hidden
          rounded-2xl border
          border-[#99B8BF]/20
          bg-white
          shadow-inner
        "
            >

                <Editor
                    height="100%"
                    defaultLanguage="plaintext"
                    theme="light"
                    value={value}
                    onChange={(val) => onChange(val ?? "")}
                    loading={
                        <div className="p-4 text-sm text-slate-500">
                            Loading editor...
                        </div>
                    }
                    options={{
                        fontSize: 15,

                        fontFamily: "JetBrains Mono",

                        minimap: {
                            enabled: false,
                        },

                        wordWrap: "on",

                        scrollBeyondLastLine: false,

                        automaticLayout: true,

                        smoothScrolling: true,

                        lineNumbers: "on",

                        roundedSelection: true,

                        padding: {
                            top: 20,
                        },

                        cursorBlinking: "smooth",

                        renderLineHighlight: "all",

                        renderLineHighlightOnlyWhenFocus: false,

                        overviewRulerBorder: false,

                        hideCursorInOverviewRuler: true,

                        lineNumbersMinChars: 3,

                        scrollbar: {
                            verticalScrollbarSize: 10,
                            horizontalScrollbarSize: 10,
                        },
                    }}
                    onMount={(editor, monaco) => {
                        monaco.editor.defineTheme("graphTheme", {
                            base: "vs",
                            inherit: true,

                            rules: [],

                            colors: {
                                // editor background
                                "editor.background": "#FCFCFD",

                                // line numbers
                                "editorLineNumber.foreground": "#61808C",

                                // active line number
                                "editorLineNumber.activeForeground": "#61808C",

                                // gutter background
                                "editorGutter.background": "#F7FAFB",

                                // active line background
                                "editor.lineHighlightBackground": "#99B8BF20",

                                // active line border
                                "editor.lineHighlightBorder": "#99B8BF40",

                                // cursor
                                "editorCursor.foreground": "#A62B1F",

                                // selection
                                "editor.selectionBackground": "#F2B2AC66",

                                "editor.inactiveSelectionBackground": "#F2B2AC33",

                                // indent guides
                                "editorIndentGuide.background1": "#E3ECF0",

                                // whitespace
                                "editorWhitespace.foreground": "#D7E2E7",

                                // scrollbar
                                "scrollbarSlider.background": "#99B8BF55",

                                "scrollbarSlider.hoverBackground": "#61808C66",

                                "scrollbarSlider.activeBackground": "#61808C88",
                            },
                        });

                        monaco.editor.setTheme("graphTheme");
                    }}
                />
            </div>
        </div>
    );
}
