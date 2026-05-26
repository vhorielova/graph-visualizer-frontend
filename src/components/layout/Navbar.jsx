import { NavLink } from "react-router-dom";
import { useState } from "react";

const NAV_LINKS = [
    { to: "/", label: "Головна" },
    { to: "/algorithms", label: "Алгоритми" },
];

export default function Navbar() {
    const [menuOpen, setMenuOpen] = useState(false);

    return (
        <header className="sticky top-0 z-50 px-3 pt-3">
            <nav
                className="
          mx-auto flex h-20 max-w-[1800px]
          items-center justify-between
          rounded-2xl border border-white/20
          bg-[#61808C] px-8
          shadow-[0_8px_30px_rgba(0,0,0,0.08)]
          backdrop-blur-md
        "
            >
                {/* Зображення графа */}
                <NavLink
                    to="/"
                    className="flex items-center gap-4"
                    onClick={() => setMenuOpen(false)}
                >
                    <GraphLogo />

                    <div className="flex flex-col">
            <span className="text-3xl font-bold tracking-tight text-white">
              Візуалізація графів
            </span>
                    </div>
                </NavLink>

                {/* Навігаційне меню */}
                <ul className="hidden items-center gap-3 md:flex">
                    {NAV_LINKS.map(({ to, label }) => (
                        <li key={to}>
                            <NavLink
                                to={to}
                                end={to === "/"}
                                className={({ isActive }) =>
                                    `
                  rounded-xl px-5 py-2.5
                  text-lg font-semibold
                  transition-all duration-200
                  ${
                                        isActive
                                            ? "bg-[#FFFFFF] text-[#61808C] shadow-sm"
                                            : "text-white hover:bg-[#99B8BF]/30 hover:text-white"
                                    }
                `
                                }
                            >
                                {label}
                            </NavLink>
                        </li>
                    ))}
                </ul>

                {/* Кнопка для мобільної версії */}
                <button
                    onClick={() => setMenuOpen((v) => !v)}
                    className="
            flex flex-col gap-1.5
            rounded-lg p-2
            transition hover:bg-white/10
            md:hidden
          "
                    aria-label="Меню"
                >
          <span
              className={`h-0.5 w-6 rounded bg-white transition ${
                  menuOpen ? "translate-y-2 rotate-45" : ""
              }`}
          />
                    <span
                        className={`h-0.5 w-6 rounded bg-white transition ${
                            menuOpen ? "opacity-0" : ""
                        }`}
                    />
                    <span
                        className={`h-0.5 w-6 rounded bg-white transition ${
                            menuOpen ? "-translate-y-2 -rotate-45" : ""
                        }`}
                    />
                </button>
            </nav>

            {/* Меню для мобільної версії */}
            {menuOpen && (
                <div
                    className="
            mx-auto mt-2 flex max-w-[1800px]
            flex-col gap-2 rounded-2xl
            border border-white/20
            bg-[#61808C]/95 p-4
            shadow-lg backdrop-blur-md
            md:hidden
          "
                >
                    {NAV_LINKS.map(({ to, label }) => (
                        <NavLink
                            key={to}
                            to={to}
                            end={to === "/"}
                            onClick={() => setMenuOpen(false)}
                            className={({ isActive }) =>
                                `
                rounded-xl px-4 py-3
                text-base font-medium
                transition
                ${
                                    isActive
                                        ? "bg-[#F2A88D] text-[#A62B1F]"
                                        : "text-white hover:bg-[#99B8BF]/30"
                                }
              `
                            }
                        >
                            {label}
                        </NavLink>
                    ))}
                </div>
            )}
        </header>
    );
}

function GraphLogo() {
    return (
        <svg
            viewBox="0 0 48 48"
            className="h-11 w-11"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            {/* Ребра */}
            <line
                x1="12"
                y1="12"
                x2="36"
                y2="12"
                stroke="white"
                strokeWidth="2.2"
            />
            <line
                x1="12"
                y1="12"
                x2="12"
                y2="36"
                stroke="white"
                strokeWidth="2.2"
            />
            <line
                x1="36"
                y1="12"
                x2="36"
                y2="36"
                stroke="white"
                strokeWidth="2.2"
            />
            <line
                x1="12"
                y1="36"
                x2="36"
                y2="36"
                stroke="white"
                strokeWidth="2.2"
            />
            <line
                x1="12"
                y1="12"
                x2="36"
                y2="36"
                stroke="white"
                strokeWidth="2.2"
            />

            {/* Вершини */}
            <circle cx="12" cy="12" r="4.5" fill="white" />
            <circle cx="36" cy="12" r="4.5" fill="white" />
            <circle cx="12" cy="36" r="4.5" fill="white" />
            <circle cx="36" cy="36" r="4.5" fill="white" />
        </svg>
    );
}