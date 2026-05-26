import { useEffect, useRef, useState } from "react";
import GraphCanvas from "../components/canvas/GraphCanvas";
import GraphEditor from "../components/editor/GraphEditor";
import {useGraph} from "../hooks/useGraph.js";

export default function HomePage() {
    const [isDirected, setIsDirected] = useState(false);
    const [forcesEnabled, setForcesEnabled] = useState(true);
    const { text, graphData, updateText } = useGraph();
    const [nodeStatuses, setNodeStatuses] = useState({});
    const animationTimeoutRef = useRef(null);
    const fileInputRef = useRef(null);

    useEffect(() => {
        return () => {
            if (animationTimeoutRef.current) {
                clearTimeout(animationTimeoutRef.current);
            }
        };
    }, []);

    function clearAnimation() {
        if (animationTimeoutRef.current) {
            clearTimeout(animationTimeoutRef.current);
            animationTimeoutRef.current = null;
        }
    }

    function handleTextChange(newText) {
        clearAnimation();
        setNodeStatuses({});
        updateText(newText);
    }

    function handleDownloadGraph() {
        const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = url;
        link.download = "graph.txt";
        link.click();

        URL.revokeObjectURL(url);
    }

    function handleUploadGraph(event) {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();

        reader.onload = (e) => {
            const loadedText = e.target.result;
            handleTextChange(loadedText);
        };

        reader.readAsText(file);

        event.target.value = "";
    }

    return (
        <main className="mx-auto max-w-[1800px] px-4 py-5">
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-[360px_1fr_320px]">
                {/* Ліва панель */}
                <aside
                    className="
            rounded-3xl border border-[#99B8BF]/25
            bg-white/90 p-5
            shadow-[0_4px_20px_rgba(0,0,0,0.04)]
            backdrop-blur-sm
          "
                >
                    <div className="mb-5 flex items-center justify-between">
                        <h2 className="text-2xl font-bold text-[#61808C]">
                            Редактор графа
                        </h2>
                    </div>

                    <div className="flex gap-3">
                        <button
                            onClick={handleDownloadGraph}
                            className="
            rounded-2xl border-2 border-solid border-[#61808C]
            px-5 py-2.5 text-sm font-semibold
            text-[#61808C]
            transition-all
            hover:bg-[#61808C] hover:text-white
        "
                        >
                            Завантажити граф
                        </button>

                        <button
                            onClick={() => fileInputRef.current.click()}
                            className="
            rounded-2xl border-2 border-solid border-[#A62B1F]
            px-2 py-2.5 text-sm font-semibold
            text-[#A62B1F]
            transition-all
            hover:bg-[#A62B1F] hover:text-white
        "
                        >
                            Обрати граф .txt
                        </button>

                        <input
                            ref={fileInputRef}
                            type="file"
                            accept=".txt"
                            onChange={handleUploadGraph}
                            className="hidden"
                        />
                    </div>

                    <div className="overflow-hidden rounded-2xl my-2">
                        <GraphEditor value={text} onChange={handleTextChange} />
                    </div>
                </aside>

                {/* Центр */}
                <section
                    className="
            rounded-3xl border border-[#99B8BF]/25
            bg-white/90 p-6
            shadow-[0_4px_20px_rgba(0,0,0,0.04)]
            backdrop-blur-sm
          "
                >
                    {/* Кнопки для графа */}
                    <div className="mb-6 flex flex-wrap items-center gap-4">
                        {/* неорієнтований/орієнтований */}
                        <div className="flex rounded-2xl bg-[#FFFFFF]/25
                         border-2 border-solid border-[#61808C]">
                            <button
                                onClick={() => setIsDirected(false)}
                                className={`
                  rounded-l-xl px-5 py-2.5
                  text-sm font-semibold
                  transition-all
                  ${
                                    !isDirected
                                        ? "bg-[#61808C] text-white shadow-sm"
                                        : "text-[#61808C] hover:bg-[#61808C]/10"
                                }
                `}
                            >
                                Неорієнтований
                            </button>

                            <button
                                onClick={() => setIsDirected(true)}
                                className={`
                  rounded-r-xl px-5 py-2.5
                  text-sm font-semibold
                  transition-all
                  ${
                                    isDirected
                                        ? "bg-[#61808C] text-white shadow-sm"
                                        : "text-[#61808C] hover:bg-[#61808C]/10"
                                }
                `}
                            >
                                Орієнтований
                            </button>
                        </div>

                        {/* сили/статика */}
                        <div className="flex rounded-2xl bg-[#FFFFFF]
                        border-2 border-solid border-[#A62B1F]">
                            <button
                                onClick={() => setForcesEnabled(true)}
                                className={`
                  rounded-l-xl px-5 py-2.5
                  text-sm font-semibold
                  transition-all
                  ${
                                    forcesEnabled
                                        ? "bg-[#A62B1F] text-[#FFFFFF]"
                                        : "text-[#A62B1F] hover:bg-[#A62B1F]/5"
                                }
                `}
                            >
                                Сили
                            </button>

                            <button
                                onClick={() => setForcesEnabled(false)}
                                className={`
                  rounded-r-xl px-5 py-2.5
                  text-sm font-semibold
                  transition-all
                  ${
                                    !forcesEnabled
                                        ? "bg-[#A62B1F] text-[#FFFFFF]"
                                        : "text-[#A62B1F] hover:bg-[#A62B1F]/5"
                                }
                `}
                            >
                                Статика
                            </button>
                        </div>

                    </div>

                    {/* Канвас */}
                    <div
                        className="
              relative flex min-h-[720px]
              items-center justify-center
              overflow-hidden rounded-3xl
              border border-[#99B8BF]/20
              bg-[#fcfcfd]
            "
                        style={{
                            backgroundImage:
                                "radial-gradient(#d9e4e8 1px, transparent 1px)",
                            backgroundSize: "22px 22px",
                        }}
                    >
                        <GraphCanvas
                            nodes={graphData.nodes}
                            edges={graphData.edges}
                            isDirected={isDirected}
                            forcesEnabled={forcesEnabled}
                            nodeStatuses={nodeStatuses}
                        />
                    </div>
                </section>

                {/* Права панель */}
                <aside
                    className="
            rounded-3xl border border-[#99B8BF]/25
            bg-white/90 p-6
            shadow-[0_4px_20px_rgba(0,0,0,0.04)]
            backdrop-blur-sm
          "
                >
                    <h2 className="mb-6 text-2xl font-bold text-[#61808C]">
                        Як користуватись
                    </h2>

                    <div
                        className="
              space-y-5 rounded-2xl
              border border-[#F2B2AC]
              bg-[#fffaf9]
              p-5
            "
                    >
                        <InstructionItem
                            number="1"
                            text="Одне число задає вершину графа."
                        />

                        <InstructionItem
                            number="1 2"
                            text="Два числа задають ребро графа."
                        />

                        <InstructionItem
                            number="1 2 5"
                            text="Три числа задають ребро з вагою."
                        />

                        <InstructionItem
                            number="F"
                            text='Режим "Сили" автоматично впорядковує граф.'
                        />

                        <InstructionItem
                            number="S"
                            text='Режим "Статика" дозволяє вручну пересувати вершини.'
                        />
                    </div>
                </aside>
            </div>
        </main>
    );
}

function InstructionItem({ number, text }) {
    return (
        <div className="flex items-start gap-4">
            <div
                className="
          flex min-h-10 min-w-10
          items-center justify-center
          rounded-xl bg-[#F2A88D]/30
          text-sm font-bold
          text-[#A62B1F]
        "
            >
                {number}
            </div>

            <p className="text-sm leading-6 text-slate-700">{text}</p>
        </div>
    );
}


