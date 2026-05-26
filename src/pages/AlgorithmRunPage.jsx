import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { fetchAlgorithmById, runAlgorithm } from "../api/algorithmApi.js";
import GraphCanvas from "../components/canvas/GraphCanvas.jsx";
import GraphEditor from "../components/editor/GraphEditor.jsx";
import { useGraph } from "../hooks/useGraph.js";
import {
    useAlgorithmPlayer,
    describeStep,
} from "../hooks/useAlgorithmPlayer.js";
import { STATUS_STYLES } from '../utils/nodeStyles.js'

function getVisual(tags = []) {
    const isWeighted = tags.includes("Зважений");
    return {
        color:       isWeighted ? "#A62B1F" : "#61808C",
        lightColor:  isWeighted ? "#fff5f4" : "#e8f1f3",
        borderColor: isWeighted ? "#F2B2AC" : "#99B8BF",
    };
}

function getActiveEdge(step) {
    if (!step) return null

    if (step.edge) return step.edge

    const edgeSteps = [
        'PROCESS_EDGE',
        'DISCOVER_NODE',
        'RELAX_EDGE',
        'UPDATE_DISTANCE',
        'ADD_EDGE_TO_TREE',
        'REJECT_EDGE',
    ]

    if (
        edgeSteps.includes(step.type) &&
        step.nodeId != null &&
        step.targetNodeId != null
    ) {
        return {
            from: step.nodeId,
            to: step.targetNodeId,
        }
    }

    return null
}

export default function AlgorithmRunPage() {
    const { algorithmId } = useParams();
    const navigate = useNavigate();

    const [algorithm, setAlgorithm] = useState(null);
    const [loading, setLoading]     = useState(true);
    const [error, setError]         = useState(null);
    const [running, setRunning]     = useState(false);
    const [startNode, setStartNode] = useState(1);

    const [isDirected, setIsDirected]       = useState(false);
    const [forcesEnabled, setForcesEnabled] = useState(true);

    const { text, graphData, updateText } = useGraph();
    const player = useAlgorithmPlayer();

    useEffect(() => {
        fetchAlgorithmById(algorithmId)
            .then(data => {
                const tags = data.tags?.split(",") ?? [];
                setAlgorithm({ ...data, tags, uses: data.uses?.split(",") ?? [] });
            })
            .catch(() => setError("Алгоритм не знайдено"))
            .finally(() => setLoading(false));
    }, [algorithmId]);

    async function handleRun() {
        player.reset();
        setRunning(true);
        try {
            const steps = await runAlgorithm(
                algorithmId,
                { vertices: graphData.nodes, edges: graphData.edges, oriented: isDirected },
                startNode
            );
            player.loadSteps(steps);
            player.play();
        } catch {
            setError("Помилка під час виконання алгоритму");
        } finally {
            setRunning(false);
        }
    }

    if (loading) return <PageSkeleton />;
    if (error)   return <PageError message={error} onBack={() => navigate("/algorithms")} />;

    const visual = getVisual(algorithm.tags);
    const hasSteps = player.steps.length > 0;
    const progress = hasSteps
        ? ((player.currentStep + 1) / player.steps.length) * 100
        : 0;
    const currentStepData = player.steps[player.currentStep] ?? null;

    const activeEdge = getActiveEdge(currentStepData)

    const queueOrStack = currentStepData?.queue ?? currentStepData?.stack ?? []
    const queueLabel = algorithmId === 'dfs' ? 'Стек' : 'Черга'

    return (
        <main className="mx-auto max-w-[1800px] px-4 py-5">

            {/* Хлібні крихти */}
            <div className="mb-4 flex items-center gap-2 text-sm text-slate-400">
                <button
                    onClick={() => navigate("/algorithms")}
                    className="transition-colors hover:text-[#61808C]"
                >
                    Алгоритми
                </button>
                <span>/</span>
                <span className="font-medium" style={{ color: visual.color }}>
                    {algorithm.name}
                </span>
            </div>

            <div className="grid grid-cols-1 gap-5 xl:grid-cols-[320px_1fr_300px]">

                {/* ЛІВА ПАНЕЛЬ */}
                <aside className="flex flex-col gap-4">

                    {/* Інфо про алгоритм */}
                    <div
                        className="rounded-3xl border p-5"
                        style={{ backgroundColor: visual.lightColor, borderColor: visual.borderColor }}
                    >
                        <div className="mb-3 flex items-center gap-3">

                            <div>
                                <h1 className="text-base font-bold text-slate-800">{algorithm.name}</h1>
                                <p className="text-xs text-slate-400">{algorithm.nameEn}</p>
                            </div>
                        </div>
                        <p className="mb-4 text-sm leading-6 text-slate-600">{algorithm.description}</p>
                        <div className="flex gap-3">
                            <ComplexityBadge label="Час"     value={algorithm.timeComplexity}  color={visual.color} borderColor={visual.borderColor} />
                            <ComplexityBadge label="Пам'ять" value={algorithm.spaceComplexity} color={visual.color} borderColor={visual.borderColor} />
                        </div>
                    </div>

                    {/* Редактор */}
                    <div className="rounded-3xl border border-[#99B8BF]/25 bg-white/90 p-5 shadow-[0_4px_20px_rgba(0,0,0,0.04)]">
                        <div className="mb-3 flex items-center justify-between">
                            <h2 className="text-sm font-bold text-[#61808C]">Редактор графа</h2>
                            <button
                                className="rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors hover:opacity-80"
                                style={{ backgroundColor: visual.lightColor, color: visual.color, border: `1px solid ${visual.borderColor}` }}
                            >
                                Приклад графа
                            </button>
                        </div>
                        <GraphEditor value={text} onChange={updateText} />
                    </div>
                </aside>

                {/* ЦЕНТР: канвас */}
                <section className="rounded-3xl border border-[#99B8BF]/25 bg-white/90 p-6 shadow-[0_4px_20px_rgba(0,0,0,0.04)]">
                    <div className="mb-5 flex flex-wrap items-center gap-3">
                        <div className="flex rounded-2xl border-2 border-[#61808C]">
                            <button onClick={() => setIsDirected(false)} className={`rounded-l-xl px-4 py-2 text-sm font-semibold transition-all ${!isDirected ? "bg-[#61808C] text-white" : "text-[#61808C] hover:bg-[#61808C]/10"}`}>Неорієнт.</button>
                            <button onClick={() => setIsDirected(true)}  className={`rounded-r-xl px-4 py-2 text-sm font-semibold transition-all ${isDirected  ? "bg-[#61808C] text-white" : "text-[#61808C] hover:bg-[#61808C]/10"}`}>Орієнт.</button>
                        </div>
                        <div className="flex rounded-2xl border-2 border-[#A62B1F]">
                            <button onClick={() => setForcesEnabled(true)}  className={`rounded-l-xl px-4 py-2 text-sm font-semibold transition-all ${forcesEnabled  ? "bg-[#A62B1F] text-white" : "text-[#A62B1F] hover:bg-[#A62B1F]/5"}`}>Сили</button>
                            <button onClick={() => setForcesEnabled(false)} className={`rounded-r-xl px-4 py-2 text-sm font-semibold transition-all ${!forcesEnabled ? "bg-[#A62B1F] text-white" : "text-[#A62B1F] hover:bg-[#A62B1F]/5"}`}>Статика</button>
                        </div>
                    </div>

                    <div
                        className="relative flex min-h-[620px] items-center justify-center overflow-hidden rounded-3xl border border-[#99B8BF]/20 bg-[#fcfcfd]"
                        style={{ backgroundImage: "radial-gradient(#d9e4e8 1px, transparent 1px)", backgroundSize: "22px 22px" }}
                    >
                        <GraphCanvas
                            nodes={graphData.nodes}
                            edges={graphData.edges}
                            isDirected={isDirected}
                            forcesEnabled={forcesEnabled}
                            nodeStatuses={player.nodeStatuses}
                            activeEdge={activeEdge}
                        />
                    </div>
                </section>

                {/* ПРАВА ПАНЕЛЬ */}
                <aside className="flex flex-col gap-4">

                    {/* Запуск */}
                    <div className="rounded-3xl border border-[#99B8BF]/25 bg-white/90 p-5 shadow-[0_4px_20px_rgba(0,0,0,0.04)]">
                        <h2 className="mb-4 text-sm font-bold text-[#61808C]">Запуск</h2>
                        <label className="mb-1 block text-xs font-medium text-slate-500">Стартова вершина</label>
                        <input
                            type="number"
                            min={1}
                            value={startNode}
                            onChange={e => setStartNode(Number(e.target.value))}
                            className="mb-4 w-full rounded-xl border border-[#99B8BF]/40 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#61808C] focus:ring-2 focus:ring-[#61808C]/20"
                        />
                        <button
                            onClick={handleRun}
                            disabled={running}
                            className="w-full rounded-2xl py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90 active:opacity-80 disabled:opacity-50"
                            style={{ backgroundColor: visual.color }}
                        >
                            {running ? "Виконується..." : "Запустити"}
                        </button>
                    </div>

                    {/* Керування кроками */}
                    <div className="rounded-3xl border border-[#99B8BF]/25 bg-white/90 p-5 shadow-[0_4px_20px_rgba(0,0,0,0.04)]">
                        <h2 className="mb-4 text-sm font-bold text-[#61808C]">Кроки</h2>

                        {/* Прогрес */}
                        <div className="mb-4">
                            <div className="mb-1 flex justify-between text-xs text-slate-400">
                                <span>Крок</span>
                                <span>{hasSteps ? `${player.currentStep + 1} / ${player.steps.length}` : "— / —"}</span>
                            </div>
                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                                <div
                                    className="h-full rounded-full transition-all duration-300"
                                    style={{ width: `${progress}%`, backgroundColor: visual.color }}
                                />
                            </div>
                        </div>

                        {/* Кнопки керування */}
                        <div className="mb-4 flex justify-center gap-2">
                            {[
                                { icon: "⏮", label: "На початок", action: player.goFirst, disabled: !hasSteps || player.currentStep <= 0 },
                                { icon: "⏪", label: "Назад",      action: player.goPrev,  disabled: !hasSteps || player.currentStep <= 0 },
                                { icon: player.isPlaying ? "⏸" : "▶", label: player.isPlaying ? "Пауза" : "Грати",
                                    action: player.isPlaying ? player.pause : player.play, disabled: !hasSteps },
                                { icon: "⏩", label: "Вперед",     action: player.goNext,  disabled: !hasSteps || player.currentStep >= player.steps.length - 1 },
                                { icon: "⏭", label: "В кінець",   action: player.goLast,  disabled: !hasSteps || player.currentStep >= player.steps.length - 1 },
                            ].map(({ icon, label, action, disabled }) => (
                                <button
                                    key={label}
                                    title={label}
                                    onClick={action}
                                    disabled={disabled}
                                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-sm text-slate-500 transition-all hover:border-[#99B8BF] hover:text-[#61808C] disabled:opacity-30"
                                >
                                    {icon}
                                </button>
                            ))}
                        </div>

                        {/* Опис поточного кроку */}
                        <div
                            className="min-h-[80px] rounded-2xl border p-4 text-sm leading-6"
                            style={{ backgroundColor: visual.lightColor, borderColor: visual.borderColor }}
                        >
                            {currentStepData
                                ? <span className="text-slate-700">{describeStep(currentStepData)}</span>
                                : <span className="italic text-slate-400">Натисніть «Запустити», щоб розпочати візуалізацію.</span>
                            }
                        </div>
                        {queueOrStack.length > 0 && (
                            <div className="mt-3">
                                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                                    {queueLabel}
                                </p>
                                <div className="flex flex-wrap gap-1.5">
                                    {queueOrStack.map((id, i) => (
                                        <span
                                            key={i}
                                            className="flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold"
                                            style={{
                                                backgroundColor: visual.lightColor,
                                                color: visual.color,
                                                border: `1px solid ${visual.borderColor}`
                                            }}
                                        >
                                            {id}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Легенда кольорів */}
                    {hasSteps && (
                        <div className="rounded-3xl border border-[#99B8BF]/25 bg-white/90 p-5 shadow-[0_4px_20px_rgba(0,0,0,0.04)]">
                            <h2 className="mb-3 text-sm font-bold text-[#61808C]">Позначення</h2>
                            <div className="flex flex-col gap-2">
                                {[
                                    { style: STATUS_STYLES.active,   label: "Поточна вершина" },
                                    { style: STATUS_STYLES.next,     label: "Знайдений сусід" },
                                    { style: STATUS_STYLES.in_queue, label: "В черзі / стеку" },
                                    { style: STATUS_STYLES.visited,  label: "Оброблена" },
                                ].map(({ style, label }) => (
                                    <div key={label} className="flex items-center gap-2 text-xs text-slate-600">
                                        <div
                                            className="h-4 w-4 flex-shrink-0 rounded-full border border-slate-200"
                                            style={{ backgroundColor: style.stroke }}
                                        />
                                        {label}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Застосування */}
                    <div className="rounded-3xl border border-[#99B8BF]/25 bg-white/90 p-5 shadow-[0_4px_20px_rgba(0,0,0,0.04)]">
                        <h2 className="mb-3 text-sm font-bold text-[#61808C]">Застосування</h2>
                        <div className="flex flex-wrap gap-2">
                            {algorithm.uses.map(u => (
                                <span key={u} className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs text-slate-600">{u}</span>
                            ))}
                        </div>
                    </div>
                </aside>
            </div>
        </main>
    );
}

function ComplexityBadge({ label, value, color, borderColor }) {
    return (
        <div className="flex flex-1 flex-col items-center gap-1 rounded-xl border bg-white py-2" style={{ borderColor }}>
            <span className="text-xs text-slate-400">{label}</span>
            <span className="font-mono text-sm font-bold" style={{ color }}>{value}</span>
        </div>
    );
}

function PageSkeleton() {
    return (
        <main className="mx-auto max-w-[1800px] px-4 py-5">
            <div className="mb-4 h-4 w-48 animate-pulse rounded bg-slate-100" />
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-[320px_1fr_300px]">
                {[...Array(3)].map((_, i) => <div key={i} className="h-[600px] animate-pulse rounded-3xl bg-slate-100" />)}
            </div>
        </main>
    );
}

function PageError({ message, onBack }) {
    return (
        <main className="mx-auto max-w-[1800px] px-4 py-5">
            <div className="rounded-2xl border border-[#F2B2AC] bg-[#fff5f4] px-6 py-5">
                <p className="mb-3 text-sm text-[#A62B1F]">{message}</p>
                <button onClick={onBack} className="text-sm font-semibold text-[#A62B1F] underline">Повернутись до списку</button>
            </div>
        </main>
    );
}