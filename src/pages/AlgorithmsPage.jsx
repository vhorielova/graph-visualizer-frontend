import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { fetchAlgorithms } from "../api/algorithmApi.js";

function mapAlgorithm(algo) {
    const tags = algo.tags?.split(",") ?? [];
    const isWeighted = tags.includes("Зважений");

    return {
        ...algo,
        short: algo.shortName,
        complexity: {
            time: algo.timeComplexity,
            space: algo.spaceComplexity,
        },
        tags,
        uses: algo.uses?.split(",") ?? [],
        color:       isWeighted ? "#A62B1F" : "#61808C",
        lightColor:  isWeighted ? "#fff5f4" : "#e8f1f3",
        borderColor: isWeighted ? "#F2B2AC" : "#99B8BF",
    };
}

export default function AlgorithmsPage() {
    const navigate = useNavigate();
    const [algorithms, setAlgorithms] = useState([]);
    const [loading, setLoading]       = useState(true);
    const [error, setError]           = useState(null);

    useEffect(() => {
        fetchAlgorithms()
            .then(data => setAlgorithms(data.map(mapAlgorithm)))
            .catch(() => setError("Не вдалось завантажити алгоритми"))
            .finally(() => setLoading(false));
    }, []);

    return (
        <main className="mx-auto max-w-[1800px] px-4 py-5">
            {/* Заголовок */}
            <div className="mb-8 rounded-3xl border border-[#99B8BF]/25 bg-white/90 px-8 py-7 shadow-[0_4px_20px_rgba(0,0,0,0.04)] backdrop-blur-sm">
                <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
                    <h1 className="text-3xl font-bold text-[#61808C]">
                        Алгоритми на графах
                    </h1>
                    <p className="max-w-md text-sm leading-6 text-slate-500">
                        Оберіть алгоритм, щоб запустити покрокову візуалізацію на власному графі.
                    </p>
                </div>
            </div>

            {loading && (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                    {[...Array(6)].map((_, i) => (
                        <div key={i} className="h-72 animate-pulse rounded-3xl bg-slate-100" />
                    ))}
                </div>
            )}

            {/* Помилка */}
            {error && (
                <div className="rounded-2xl border border-[#F2B2AC] bg-[#fff5f4] px-6 py-5 text-sm text-[#A62B1F]">
                    {error}
                </div>
            )}

            {/* Картки */}
            {!loading && !error && (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                    {algorithms.map((algo) => (
                        <AlgorithmCard
                            key={algo.id}
                            algo={algo}
                            onRun={() => navigate(`/algorithms/${algo.id}`)}
                        />
                    ))}
                </div>
            )}
        </main>
    );
}

function AlgorithmCard({ algo, onRun }) {
    return (
        <article className="flex flex-col rounded-3xl border border-[#99B8BF]/25 bg-white/90 p-6 shadow-[0_4px_20px_rgba(0,0,0,0.04)] backdrop-blur-sm transition-shadow hover:shadow-[0_8px_32px_rgba(0,0,0,0.08)]">
            {/* Теги */}
            <div className="mb-5 flex items-start justify-between gap-3">
                <div className="flex flex-wrap justify-end gap-2">
                    {algo.tags.map((tag) => (
                        <span
                            key={tag}
                            className="rounded-lg px-2.5 py-1 text-xs font-semibold"
                            style={{
                                backgroundColor: algo.lightColor,
                                color: algo.color,
                                border: `1px solid ${algo.borderColor}`,
                            }}
                        >
                            {tag}
                        </span>
                    ))}
                </div>
            </div>

            {/* Назва */}
            <h2 className="mb-1 text-lg font-bold text-slate-800">{algo.name}</h2>
            <p className="mb-4 text-xs font-medium text-slate-400">{algo.nameEn}</p>

            {/* Опис */}
            <p className="mb-5 flex-1 text-sm leading-6 text-slate-600">{algo.description}</p>

            {/* Складність */}
            <div
                className="mb-5 flex gap-4 rounded-2xl border p-4"
                style={{ backgroundColor: algo.lightColor, borderColor: algo.borderColor }}
            >
                <ComplexityItem label="Час" value={algo.complexity.time} color={algo.color} />
                <div className="w-px self-stretch" style={{ backgroundColor: algo.borderColor }} />
                <ComplexityItem label="Пам'ять" value={algo.complexity.space} color={algo.color} />
            </div>

            {/* Застосування */}
            <div className="mb-6">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Застосування
                </p>
                <div className="flex flex-wrap gap-2">
                    {algo.uses.map((u) => (
                        <span key={u} className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs text-slate-600">
                            {u}
                        </span>
                    ))}
                </div>
            </div>

            {/* Кнопка */}
            <button
                onClick={onRun}
                className="w-full rounded-2xl py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90 active:opacity-80"
                style={{ backgroundColor: algo.color }}
            >
                Перейти до візуалізації
            </button>
        </article>
    );
}

function ComplexityItem({ label, value, color }) {
    return (
        <div className="flex flex-1 flex-col items-center gap-1">
            <span className="text-xs font-medium text-slate-500">{label}</span>
            <span className="font-mono text-sm font-bold" style={{ color }}>{value}</span>
        </div>
    );
}