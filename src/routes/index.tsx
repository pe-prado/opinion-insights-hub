import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { TopTabs } from "@/components/top-tabs";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Operações de Campo — Censo Nacional 2026" },
      {
        name: "description",
        content:
          "Dashboard de controle de cotas amostrais, produtividade de pesquisadores e alertas de consistência em tempo real.",
      },
    ],
  }),
  component: OperationsDashboard,
});

type Quota = {
  label: string;
  group: "Idade" | "Gênero" | "Região" | "Escolaridade";
  current: number;
  target: number;
  tone: "primary" | "success" | "warning";
};

type Evidence = {
  interviewId: string;
  gps: { lat: number; lng: number; label: string };
  signaturePath: string;
  durationLabel: string;
  filledAt: string;
};

type Researcher = {
  initials: string;
  name: string;
  city: string;
  done: number;
  avg: string;
  status: "Ativo" | "Pausado" | "Offline";
  tone: "indigo" | "emerald" | "orange" | "rose" | "violet";
  evidence: Evidence;
};

type FeedItem = {
  id: number;
  kind: "warning" | "success" | "info" | "danger";
  label: string;
  message: string;
  time: string;
  quotaIndex: number;
  decision?: "approved" | "rejected";
};

const initialQuotas: Quota[] = [
  { label: "Idade · 16–24 anos", group: "Idade", current: 184, target: 250, tone: "primary" },
  { label: "Idade · 25–34 anos", group: "Idade", current: 342, target: 400, tone: "primary" },
  { label: "Idade · 35–59 anos", group: "Idade", current: 268, target: 500, tone: "warning" },
  { label: "Gênero · Feminino", group: "Gênero", current: 198, target: 250, tone: "success" },
  { label: "Gênero · Masculino", group: "Gênero", current: 221, target: 250, tone: "success" },
];

const sig = (seed: number) => {
  // procedural fake signature path
  let p = `M 20 ${80 + (seed % 10)}`;
  for (let i = 1; i <= 12; i++) {
    const x = 20 + i * 28;
    const y = 80 + Math.sin(i * 0.9 + seed) * 28 + (i % 2 ? -8 : 8);
    p += ` Q ${x - 14} ${y + (i % 3) * 6} ${x} ${y}`;
  }
  return p;
};

const researchers: Researcher[] = [
  { initials: "AC", name: "Ana Costa", city: "São Paulo · SP", done: 42, avg: "14m 22s", status: "Ativo", tone: "indigo",
    evidence: { interviewId: "#9421", gps: { lat: -23.561, lng: -46.625, label: "Av. Paulista, 1500 · SP" }, signaturePath: sig(1), durationLabel: "14m 22s", filledAt: "10/06/2026 · 14:32:08" } },
  { initials: "BL", name: "Bruno Lima", city: "Campinas · SP", done: 38, avg: "12m 05s", status: "Ativo", tone: "emerald",
    evidence: { interviewId: "#9418", gps: { lat: -22.907, lng: -47.063, label: "R. Barão de Jaguara, 800 · Campinas" }, signaturePath: sig(2), durationLabel: "12m 05s", filledAt: "10/06/2026 · 14:18:44" } },
  { initials: "FP", name: "Felipe Prado", city: "Santos · SP", done: 29, avg: "18m 45s", status: "Pausado", tone: "orange",
    evidence: { interviewId: "#9402", gps: { lat: -23.961, lng: -46.333, label: "Canal 4, 220 · Santos" }, signaturePath: sig(3), durationLabel: "18m 45s", filledAt: "10/06/2026 · 13:55:11" } },
  { initials: "MR", name: "Mariana Reis", city: "Sorocaba · SP", done: 35, avg: "13m 10s", status: "Ativo", tone: "violet",
    evidence: { interviewId: "#9410", gps: { lat: -23.501, lng: -47.458, label: "Pç. Frei Baraúna · Sorocaba" }, signaturePath: sig(4), durationLabel: "13m 10s", filledAt: "10/06/2026 · 14:09:27" } },
  { initials: "JS", name: "Juliana Souza", city: "Guarulhos · SP", done: 21, avg: "21m 02s", status: "Offline", tone: "rose",
    evidence: { interviewId: "#9377", gps: { lat: -23.463, lng: -46.533, label: "Aeroporto · Guarulhos" }, signaturePath: sig(5), durationLabel: "21m 02s", filledAt: "10/06/2026 · 11:42:51" } },
];

const initialFeed: FeedItem[] = [
  { id: 1, kind: "warning", label: "Alerta de Consistência", message: "Entrevista #9421 com duração atípica (1m 15s). Suspeita de speeding.", time: "agora", quotaIndex: 0 },
  { id: 2, kind: "success", label: "Resposta Verificada", message: "Entrevista #9420 com geolocalização validada. Metadados consistentes.", time: "há 4 min", quotaIndex: 3 },
  { id: 3, kind: "danger", label: "Inconsistência Crítica", message: "Entrevista #9418 com salto lógico no bloco de renda familiar.", time: "há 8 min", quotaIndex: 2 },
  { id: 4, kind: "info", label: "Nova Entrada", message: "Entrevista #9417 concluída por Ana Costa — aguardando revisão.", time: "há 12 min", quotaIndex: 1 },
];

const toneBg: Record<Quota["tone"], string> = {
  primary: "bg-primary",
  success: "bg-success",
  warning: "bg-warning",
};

const avatarTone: Record<Researcher["tone"], string> = {
  indigo: "bg-indigo-500/10 text-indigo-600",
  emerald: "bg-emerald-500/10 text-emerald-600",
  orange: "bg-orange-500/10 text-orange-600",
  rose: "bg-rose-500/10 text-rose-600",
  violet: "bg-violet-500/10 text-violet-600",
};

const statusTone: Record<Researcher["status"], string> = {
  Ativo: "text-success",
  Pausado: "text-warning",
  Offline: "text-slate-400",
};

function OperationsDashboard() {
  const [quotas, setQuotas] = useState<Quota[]>(initialQuotas);
  const [feed, setFeed] = useState<FeedItem[]>(initialFeed);
  const [flashIndex, setFlashIndex] = useState<number | null>(null);
  const [evidenceOpen, setEvidenceOpen] = useState<Researcher | null>(null);

  const totalCurrent = quotas.reduce((s, q) => s + q.current, 0);
  const totalTarget = quotas.reduce((s, q) => s + q.target, 0);
  const totalPct = ((totalCurrent / totalTarget) * 100).toFixed(1);

  // Live feed simulation
  useEffect(() => {
    const samples: Omit<FeedItem, "id" | "quotaIndex">[] = [
      { kind: "info", label: "Nova Entrada", message: "Entrevista concluída por Bruno Lima — Setor 042.", time: "agora" },
      { kind: "warning", label: "Alerta de Consistência", message: "Resposta contraditória detectada no bloco demográfico.", time: "agora" },
      { kind: "success", label: "Resposta Verificada", message: "Geofence validado para entrevista em Sorocaba.", time: "agora" },
    ];
    const id = setInterval(() => {
      const next = samples[Math.floor(Math.random() * samples.length)];
      const seq = 9422 + Math.floor(Math.random() * 80);
      const qIdx = Math.floor(Math.random() * initialQuotas.length);
      setFeed((prev) => [
        {
          ...next,
          id: Date.now(),
          quotaIndex: qIdx,
          message: next.message.replace(/Entrevista( #\d+)?/, `Entrevista #${seq}`),
        },
        ...prev,
      ].slice(0, 6));
    }, 6000);
    return () => clearInterval(id);
  }, []);

  const handleDecision = (item: FeedItem, decision: "approved" | "rejected") => {
    setFeed((prev) => prev.map((f) => (f.id === item.id ? { ...f, decision } : f)));
    if (decision === "rejected") {
      setQuotas((prev) =>
        prev.map((q, i) =>
          i === item.quotaIndex ? { ...q, current: Math.max(0, q.current - 1) } : q,
        ),
      );
      setFlashIndex(item.quotaIndex);
      setTimeout(() => setFlashIndex(null), 900);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-bg text-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-10 space-y-3 border-b border-slate-200 bg-surface/80 px-5 py-4 backdrop-blur-md">
        <div className="flex items-center justify-between">
          <div>
            <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-primary">
              <span className="inline-block size-1.5 animate-pulse rounded-full bg-primary" />
              Projeto Ativo
            </p>
            <h1 className="font-display text-lg font-extrabold leading-tight text-accent">
              Eleições Municipais 2026
            </h1>
          </div>
          <div className="grid size-10 place-items-center rounded-full border border-primary/20 bg-primary/10 font-bold text-primary">
            JD
          </div>
        </div>
        <TopTabs />
      </header>

      <main className="flex-1 space-y-8 px-5 py-6 pb-28">
        {/* KPI Strip */}
        <section className="grid grid-cols-3 gap-3">
          <Kpi label="Coletadas" value={totalCurrent.toLocaleString("pt-BR")} accent="text-accent" />
          <Kpi label="Meta" value={totalTarget.toLocaleString("pt-BR")} accent="text-slate-500" />
          <Kpi label="Progresso" value={`${totalPct}%`} accent="text-primary" />
        </section>

        {/* Sampling Quotas */}
        <section>
          <SectionHeader
            title="Cotas Amostrais · Screener (Q1)"
            trailing={`${totalPct}% Total`}
          />
          <p className="-mt-2 mb-3 text-[11px] text-slate-500">
            Cotas alimentadas exclusivamente pelas respostas do{" "}
            <span className="font-bold text-accent">Questionário 1 · Qualificação</span>.
          </p>
          <div className="space-y-3">
            {quotas.map((q, i) => {
              const pct = Math.min(100, Math.round((q.current / q.target) * 100));
              const flashing = flashIndex === i;
              return (
                <div
                  key={q.label}
                  className={`rounded-2xl border bg-surface p-4 shadow-sm transition-colors duration-300 ${
                    flashing ? "border-danger/40 bg-rose-50/60" : "border-slate-100"
                  }`}
                >
                  <div className="mb-2 flex items-end justify-between">
                    <span className="text-xs font-semibold">{q.label}</span>
                    <span
                      className={`text-xs font-medium tabular-nums transition-colors ${
                        flashing ? "text-danger" : "text-slate-400"
                      }`}
                    >
                      {q.current} / {q.target}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${toneBg[q.tone]} transition-[width] duration-700 ease-out`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Screener disqualification alert */}
          <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 shadow-sm">
            <div className="flex items-start gap-3">
              <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-amber-500 text-white shadow-md shadow-amber-500/30">
                <span className="text-lg">⛔</span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-bold uppercase tracking-widest text-amber-700">
                  Screener · Alerta de Cotas
                </p>
                <p className="mt-0.5 font-display text-sm font-extrabold leading-tight text-amber-900">
                  128 respondentes desqualificados no Screener nas últimas 24h
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-amber-800/90">
                  Cota estourada em <span className="font-bold">60+ anos</span> (72),{" "}
                  <span className="font-bold">Feminino · SP</span> (39) e{" "}
                  <span className="font-bold">Ensino Superior</span> (17). Ajuste a distribuição
                  para reduzir descartes.
                </p>
                <div className="mt-2.5 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-lg border border-amber-200 bg-white/70 px-2 py-1.5">
                    <p className="text-[9px] font-bold uppercase tracking-widest text-amber-600">Idade</p>
                    <p className="font-display text-base font-extrabold tabular-nums text-amber-900">72</p>
                  </div>
                  <div className="rounded-lg border border-amber-200 bg-white/70 px-2 py-1.5">
                    <p className="text-[9px] font-bold uppercase tracking-widest text-amber-600">Gênero</p>
                    <p className="font-display text-base font-extrabold tabular-nums text-amber-900">39</p>
                  </div>
                  <div className="rounded-lg border border-amber-200 bg-white/70 px-2 py-1.5">
                    <p className="text-[9px] font-bold uppercase tracking-widest text-amber-600">Escol.</p>
                    <p className="font-display text-base font-extrabold tabular-nums text-amber-900">17</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Digital channels + duplicate alert */}
        <DigitalChannelsSection />

        {/* Researchers */}
        <section>
          <SectionHeader title="Produtividade em Campo" trailing={`${researchers.length} ativos`} />
          <div className="overflow-hidden rounded-2xl border border-slate-100 bg-surface shadow-sm">
            <div className="grid grid-cols-12 border-b border-slate-100 bg-slate-50 px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <div className="col-span-5">Pesquisador</div>
              <div className="col-span-2 text-center">Entrev.</div>
              <div className="col-span-2 text-right">Tempo</div>
              <div className="col-span-1 text-right">Status</div>
              <div className="col-span-2 text-right">Evidências</div>
            </div>
            {researchers.map((r, i) => (
              <div
                key={r.initials}
                className={`grid grid-cols-12 items-center px-4 py-3.5 ${
                  i < researchers.length - 1 ? "border-b border-slate-50" : ""
                }`}
              >
                <div className="col-span-5 flex items-center gap-3">
                  <div className={`grid size-8 place-items-center rounded-lg text-[10px] font-bold ${avatarTone[r.tone]}`}>
                    {r.initials}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-accent">{r.name}</p>
                    <p className="truncate text-[10px] text-slate-400">{r.city}</p>
                  </div>
                </div>
                <div className="col-span-2 text-center text-xs font-semibold tabular-nums">{r.done}</div>
                <div className="col-span-2 text-right text-xs tabular-nums text-slate-500">{r.avg}</div>
                <div className={`col-span-1 text-right text-[10px] font-bold uppercase tracking-wide ${statusTone[r.status]}`}>
                  {r.status[0]}
                </div>
                <div className="col-span-2 text-right">
                  <button
                    type="button"
                    onClick={() => setEvidenceOpen(r)}
                    className="inline-flex items-center gap-1 rounded-md border border-primary/20 bg-primary/5 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-primary transition-colors hover:bg-primary/15"
                  >
                    <span>📍</span> Ver
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Live Feed */}
        <section>
          <SectionHeader
            title="Feed em Tempo Real"
            trailing={
              <span className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary/60" />
                  <span className="relative inline-flex size-2 rounded-full bg-primary" />
                </span>
                ao vivo
              </span>
            }
          />
          <div className="space-y-3">
            {feed.map((item) => (
              <FeedCard
                key={item.id}
                item={item}
                quotaLabel={quotas[item.quotaIndex]?.label}
                onDecision={handleDecision}
              />
            ))}
          </div>
        </section>
      </main>

      {/* Bottom Nav */}
      <nav className="fixed inset-x-0 bottom-0 z-10 flex h-20 items-center justify-around border-t border-slate-200 bg-surface/90 px-4 backdrop-blur-xl">
        <NavItem label="Campo" active />
        <NavItem label="Dados" />
        <NavItem label="Mapa" />
        <NavItem label="Perfil" />
      </nav>

      {evidenceOpen && (
        <EvidenceModal r={evidenceOpen} onClose={() => setEvidenceOpen(null)} />
      )}
    </div>
  );
}

function EvidenceModal({ r, onClose }: { r: Researcher; onClose: () => void }) {
  const ev = r.evidence;
  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end justify-center bg-accent/50 backdrop-blur-sm sm:items-center"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-surface p-5 shadow-2xl sm:rounded-3xl"
      >
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-200 sm:hidden" />
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-primary">
              Evidências da entrevista {ev.interviewId}
            </p>
            <p className="font-display text-base font-extrabold text-accent">
              {r.name}
            </p>
            <p className="text-[11px] text-slate-500">{r.city}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400 hover:text-accent"
          >
            ✕
          </button>
        </div>

        {/* GPS Map */}
        <div className="mt-4">
          <p className="mb-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-400">
            Localização GPS
          </p>
          <div className="relative h-44 overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-emerald-50 via-sky-50 to-indigo-50">
            <svg viewBox="0 0 400 200" className="absolute inset-0 h-full w-full">
              {/* fake streets */}
              <g stroke="#cbd5e1" strokeWidth="1.2" fill="none">
                <path d="M0 60 L400 80" />
                <path d="M0 140 L400 120" />
                <path d="M80 0 L60 200" />
                <path d="M200 0 L220 200" />
                <path d="M320 0 L300 200" />
              </g>
              <g stroke="#94a3b8" strokeWidth="0.6" fill="none" opacity="0.6">
                <path d="M0 30 L400 50" />
                <path d="M0 170 L400 180" />
                <path d="M140 0 L130 200" />
                <path d="M270 0 L260 200" />
              </g>
            </svg>
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-full">
              <div className="grid size-8 place-items-center rounded-full bg-primary text-white shadow-lg">
                📍
              </div>
              <div className="mx-auto mt-0.5 size-2 rounded-full bg-primary/40 blur-[1px]" />
            </div>
            <div className="absolute bottom-2 left-2 rounded-md bg-white/85 px-2 py-1 font-mono text-[10px] text-slate-700 shadow">
              {ev.gps.lat.toFixed(3)}, {ev.gps.lng.toFixed(3)}
            </div>
          </div>
          <p className="mt-1.5 text-[11px] text-slate-600">{ev.gps.label}</p>
        </div>

        {/* Signature */}
        <div className="mt-4">
          <p className="mb-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-400">
            Assinatura coletada
          </p>
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
            <svg viewBox="0 0 400 160" className="block h-32 w-full">
              <path
                d={ev.signaturePath}
                fill="none"
                stroke="#0f172a"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <line x1="20" x2="380" y1="135" y2="135" stroke="#cbd5e1" strokeDasharray="3 3" />
            </svg>
          </div>
        </div>

        {/* Timing */}
        <div className="mt-4 grid grid-cols-2 gap-2">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400">
              Duração
            </p>
            <p className="mt-0.5 font-display text-lg font-extrabold tabular-nums text-accent">
              {ev.durationLabel}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400">
              Preenchido em
            </p>
            <p className="mt-0.5 font-mono text-[11px] font-semibold text-accent">
              {ev.filledAt}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-4 w-full rounded-xl bg-accent px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-bg hover:opacity-90"
        >
          Fechar
        </button>
      </div>
    </div>
  );
}

function Kpi({ label, value, accent }: { label: string; value: string; accent: string }) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-surface p-3 shadow-sm">
      <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{label}</p>
      <p className={`mt-1 font-display text-xl font-extrabold tabular-nums ${accent}`}>{value}</p>
    </div>
  );
}

function SectionHeader({ title, trailing }: { title: string; trailing?: React.ReactNode }) {
  return (
    <div className="mb-4 flex items-center justify-between">
      <h2 className="font-display text-sm font-bold uppercase tracking-tight text-accent">{title}</h2>
      {typeof trailing === "string" ? (
        <span className="rounded bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-500">
          {trailing}
        </span>
      ) : (
        trailing
      )}
    </div>
  );
}

function FeedCard({
  item,
  quotaLabel,
  onDecision,
}: {
  item: FeedItem;
  quotaLabel?: string;
  onDecision: (item: FeedItem, decision: "approved" | "rejected") => void;
}) {
  const styles = {
    warning: { wrap: "bg-orange-50 border-orange-100", label: "text-warning" },
    success: { wrap: "bg-surface border-slate-100 shadow-sm", label: "text-success" },
    info: { wrap: "bg-surface border-slate-100 shadow-sm", label: "text-primary" },
    danger: { wrap: "bg-rose-50 border-rose-100", label: "text-danger" },
  }[item.kind];

  const decided = item.decision;

  return (
    <div
      className={`rounded-2xl border p-4 transition-opacity ${styles.wrap} ${
        decided ? "opacity-70" : ""
      }`}
    >
      <div className="mb-1 flex items-start justify-between gap-3">
        <span className={`text-[10px] font-bold uppercase tracking-wide ${styles.label}`}>
          {item.label}
        </span>
        <span className="text-[10px] tabular-nums text-slate-400">{item.time}</span>
      </div>
      <p className="text-xs font-medium leading-relaxed text-slate-700">{item.message}</p>

      {quotaLabel && (
        <p className="mt-2 text-[10px] font-medium text-slate-400">
          Cota vinculada: <span className="text-slate-600">{quotaLabel}</span>
        </p>
      )}

      {decided ? (
        <div
          className={`mt-3 inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[10px] font-bold uppercase tracking-wide ${
            decided === "approved"
              ? "bg-success/10 text-success"
              : "bg-danger/10 text-danger"
          }`}
        >
          <span className="size-1.5 rounded-full bg-current" />
          {decided === "approved" ? "Aprovada" : "Rejeitada — cota -1"}
        </div>
      ) : (
        <div className="mt-3 flex gap-2">
          <button
            type="button"
            onClick={() => onDecision(item, "approved")}
            className="flex-1 rounded-lg border border-success/30 bg-success/10 px-3 py-2 text-[11px] font-bold uppercase tracking-wide text-success transition-colors hover:bg-success/20 active:scale-[0.98]"
          >
            Aprovar
          </button>
          <button
            type="button"
            onClick={() => onDecision(item, "rejected")}
            className="flex-1 rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-[11px] font-bold uppercase tracking-wide text-danger transition-colors hover:bg-danger/20 active:scale-[0.98]"
          >
            Rejeitar
          </button>
        </div>
      )}
    </div>
  );
}

function NavItem({ label, active = false }: { label: string; active?: boolean }) {
  return (
    <div className={`flex flex-col items-center gap-1 ${active ? "text-primary" : "text-slate-400"}`}>
      <div
        className={`size-5 rounded-md ${
          active ? "bg-primary/20" : "border-2 border-slate-300"
        } flex items-center justify-center`}
      >
        {active && <div className="size-2 rounded-sm bg-primary" />}
      </div>
      <span className="text-[10px] font-semibold uppercase tracking-wide">{label}</span>
    </div>
  );
}

/* ---------------- Digital Channels Pie + Duplicate Alert ---------------- */

type ChannelSlice = {
  key: string;
  label: string;
  value: number;
  color: string;
  swatch: string;
  icon: React.ReactNode;
};

const channelSlices: ChannelSlice[] = [
  {
    key: "wa",
    label: "WhatsApp",
    value: 40,
    color: "#25D366",
    swatch: "bg-[#25D366]",
    icon: <span className="grid size-4 place-items-center rounded-full bg-white/25 text-[9px] font-black text-white">W</span>,
  },
  {
    key: "qr",
    label: "QR Code",
    value: 30,
    color: "#0f172a",
    swatch: "bg-slate-900",
    icon: <span className="grid size-4 place-items-center rounded-sm bg-white/25 text-[9px] font-black text-white">▣</span>,
  },
  {
    key: "email",
    label: "E-mail",
    value: 20,
    color: "#6366f1",
    swatch: "bg-indigo-500",
    icon: <span className="grid size-4 place-items-center rounded bg-white/25 text-[9px] font-black text-white">✉</span>,
  },
  {
    key: "sms",
    label: "SMS",
    value: 10,
    color: "#a855f7",
    swatch: "bg-violet-500",
    icon: <span className="grid size-4 place-items-center rounded bg-white/25 text-[9px] font-black text-white">#</span>,
  },
];

function DigitalChannelsSection() {
  // Build pie via conic-gradient stops
  let acc = 0;
  const stops = channelSlices
    .map((s) => {
      const start = acc;
      acc += s.value;
      return `${s.color} ${start}% ${acc}%`;
    })
    .join(", ");

  return (
    <section>
      <SectionHeader title="Distribuição Digital" trailing="último 24h" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {/* Pie */}
        <div className="rounded-2xl border border-slate-100 bg-surface p-4 shadow-sm">
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
            Origem das Respostas Digitais
          </p>
          <div className="mt-3 flex items-center gap-4">
            <div
              className="relative size-28 shrink-0 rounded-full"
              style={{ backgroundImage: `conic-gradient(${stops})` }}
            >
              <div className="absolute inset-3 grid place-items-center rounded-full bg-surface">
                <div className="text-center">
                  <p className="font-display text-base font-extrabold leading-none text-accent">
                    2.4k
                  </p>
                  <p className="text-[8px] font-bold uppercase tracking-widest text-slate-400">
                    coletas
                  </p>
                </div>
              </div>
            </div>
            <ul className="flex-1 space-y-1.5">
              {channelSlices.map((s) => (
                <li key={s.key} className="flex items-center gap-2 text-[11px]">
                  <span className={`grid size-5 place-items-center rounded-md ${s.swatch}`}>
                    {s.icon}
                  </span>
                  <span className="flex-1 font-semibold text-accent">{s.label}</span>
                  <span className="font-mono font-bold tabular-nums text-slate-600">
                    {s.value}%
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Duplicate alert */}
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-rose-500 text-white shadow-md shadow-rose-500/30">
              <span className="text-lg">⚠</span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-bold uppercase tracking-widest text-rose-600">
                Segurança · Anti-Fraude
              </p>
              <p className="mt-0.5 font-display text-sm font-extrabold leading-tight text-rose-900">
                17 tentativas de voto duplicado bloqueadas
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-rose-700/90">
                Mesmo fingerprint / IP detectado em janela de 12 min. Respostas em quarentena
                aguardando revisão manual.
              </p>
              <div className="mt-2.5 grid grid-cols-3 gap-2 text-center">
                <DupStat label="IP" value="9" />
                <DupStat label="Device" value="6" />
                <DupStat label="Geo" value="2" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function DupStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-rose-200 bg-white/70 px-2 py-1.5">
      <p className="text-[9px] font-bold uppercase tracking-widest text-rose-500">{label}</p>
      <p className="font-display text-base font-extrabold tabular-nums text-rose-900">{value}</p>
    </div>
  );
}
