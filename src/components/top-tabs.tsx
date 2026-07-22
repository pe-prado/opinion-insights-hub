import { Link, useRouter, useRouterState } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ALL_ROLES, ROLE_ROUTES, useAuth, type Role } from "@/lib/auth-context";

export function TopTabs() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const router = useRouter();
  const { simulatedRole, setSimulatedRole, user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const tabs = ROLE_ROUTES[simulatedRole];

  // Redirect away from a tab the current role can't see
  useEffect(() => {
    if (!tabs.some((t) => t.to === pathname)) {
      router.navigate({ to: tabs[0].to });
    }
  }, [simulatedRole, pathname, tabs, router]);

  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  return (
    <div className="space-y-2">
      {/* Role simulator */}
      <div ref={ref} className="relative flex items-center gap-2">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex flex-1 items-center justify-between gap-2 rounded-lg border border-dashed border-primary/40 bg-primary/5 px-3 py-1.5 text-left transition-colors hover:bg-primary/10"
        >
          <span className="flex items-center gap-2">
            <span className="size-1.5 rounded-full bg-primary" />
            <span className="text-[9px] font-bold uppercase tracking-widest text-slate-500">
              Simular como
            </span>
            <span className="text-[11px] font-bold text-accent">{simulatedRole}</span>
          </span>
          <span className="text-[10px] text-slate-400">▾</span>
        </button>
        <button
          type="button"
          onClick={logout}
          title={user?.email}
          className="rounded-lg border border-slate-200 bg-surface px-2 py-1.5 text-[10px] font-bold uppercase tracking-wide text-slate-500 transition-colors hover:text-danger"
        >
          Sair
        </button>

        {open && (
          <div className="absolute left-0 top-full z-20 mt-1 w-full overflow-hidden rounded-lg border border-slate-200 bg-surface shadow-lg">
            {ALL_ROLES.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => {
                  setSimulatedRole(r);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between px-3 py-2 text-left text-[11px] font-semibold transition-colors hover:bg-slate-50 ${
                  r === simulatedRole ? "bg-primary/5 text-primary" : "text-slate-700"
                }`}
              >
                <span>{r}</span>
                {r === simulatedRole && <span className="text-primary">●</span>}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Tabs visible for the simulated role */}
      <div className="flex gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-slate-100/70 p-1 sm:overflow-visible">
        {tabs.map((t) => {
          const active = pathname === t.to;
          return (
            <Link
              key={t.to}
              to={t.to}
              className={`shrink-0 rounded-lg px-3 py-1.5 text-center text-[11px] font-bold uppercase tracking-wide transition-colors sm:flex-1 ${
                active ? "bg-surface text-accent shadow-sm" : "text-slate-500 hover:text-accent"
              }`}
            >
              {t.label}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

// Re-export for any legacy consumer
export type { Role };
