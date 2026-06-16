import { Link, useRouterState } from "@tanstack/react-router";

const tabs = [
  { to: "/", label: "Operacional" },
  { to: "/criador", label: "Criador" },
  { to: "/analista", label: "Analista" },
  { to: "/cliente", label: "Cliente" },
] as const;

export function TopTabs() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    <div className="flex gap-1 rounded-xl border border-slate-200 bg-slate-100/70 p-1">
      {tabs.map((t) => {
        const active = pathname === t.to;
        return (
          <Link
            key={t.to}
            to={t.to}
            className={`flex-1 rounded-lg px-3 py-1.5 text-center text-[11px] font-bold uppercase tracking-wide transition-colors ${
              active
                ? "bg-surface text-accent shadow-sm"
                : "text-slate-500 hover:text-accent"
            }`}
          >
            {t.label}
          </Link>
        );
      })}
    </div>
  );
}
