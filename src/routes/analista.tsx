import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { TopTabs } from "@/components/top-tabs";

export const Route = createFileRoute("/analista")({
  head: () => ({
    meta: [
      { title: "Painel do Analista — Plataforma de Pesquisa" },
      {
        name: "description",
        content:
          "Painel de BI e relatórios: filtre cruzamentos, analise gráficos e publique relatórios para o cliente.",
      },
    ],
  }),
  component: AnalystDashboard,
});

type SurveyStatus = "Encerrada" | "Em andamento";

type SurveyItem = {
  id: number;
  title: string;
  category: string;
  status: SurveyStatus;
  responses: number;
  finishedAt: string;
};

const surveys: SurveyItem[] = [
  {
    id: 1,
    title: "Intenção de Voto — Capital",
    category: "Política · Eleições 2026",
    status: "Em andamento",
    responses: 3917,
    finishedAt: "campo encerra em 4 dias",
  },
  {
    id: 2,
    title: "Satisfação com Transporte Público",
    category: "Mobilidade urbana",
    status: "Encerrada",
    responses: 1284,
    finishedAt: "encerrada há 2 dias",
  },
  {
    id: 3,
    title: "Avaliação Pós-Atendimento",
    category: "NPS · Varejo",
    status: "Encerrada",
    responses: 642,
    finishedAt: "encerrada há 1 semana",
  },
  {
    id: 4,
    title: "Hábitos de Consumo Digital",
    category: "Comportamento",
    status: "Em andamento",
    responses: 2105,
    finishedAt: "campo encerra em 9 dias",
  },
];

type QType = "single" | "multi" | "nps" | "text";

type Question = {
  id: string;
  type: QType;
  title: string;
  data?: { label: string; value: number }[];
  nps?: number;
  comments?: string[];
};

const questionsBySurvey: Record<number, Question[]> = {
  1: [
    {
      id: "q1",
      type: "single",
      title: "Se a eleição fosse hoje, em quem você votaria?",
      data: [
        { label: "Candidata A", value: 38 },
        { label: "Candidato B", value: 27 },
        { label: "Candidato C", value: 18 },
        { label: "Branco/Nulo", value: 11 },
        { label: "Indeciso", value: 6 },
      ],
    },
    {
      id: "q2",
      type: "multi",
      title: "Quais temas mais influenciam seu voto?",
      data: [
        { label: "Segurança", value: 62 },
        { label: "Saúde", value: 54 },
        { label: "Educação", value: 47 },
        { label: "Mobilidade", value: 33 },
        { label: "Economia", value: 41 },
      ],
    },
    {
      id: "q3",
      type: "nps",
      title: "Como você avalia a gestão atual?",
      nps: 24,
    },
    {
      id: "q4",
      type: "text",
      title: "O que mudaria na cidade?",
      comments: [
        "Mais transporte público nos bairros.",
        "Iluminação e segurança nas praças.",
        "Saúde mais ágil nos postos.",
        "Limpeza urbana é prioridade.",
        "Creches integrais perto de casa.",
        "Ciclovias conectadas de verdade.",
      ],
    },
  ],
  2: [
    {
      id: "q1",
      type: "nps",
      title: "Recomendaria o transporte público?",
      nps: -8,
    },
    {
      id: "q2",
      type: "single",
      title: "Modal mais utilizado",
      data: [
        { label: "Ônibus", value: 48 },
        { label: "Metrô", value: 27 },
        { label: "Trem", value: 14 },
        { label: "Van", value: 11 },
      ],
    },
  ],
  3: [
    {
      id: "q1",
      type: "nps",
      title: "Avalie o atendimento recebido",
      nps: 52,
    },
    {
      id: "q2",
      type: "text",
      title: "Comente sua experiência",
      comments: [
        "Atendente muito atencioso.",
        "Esperei demais na fila.",
        "Resolveu rápido, gostei.",
        "Ambiente limpo e acolhedor.",
      ],
    },
  ],
  4: [
    {
      id: "q1",
      type: "multi",
      title: "Quais redes você usa diariamente?",
      data: [
        { label: "Instagram", value: 78 },
        { label: "TikTok", value: 61 },
        { label: "YouTube", value: 72 },
        { label: "X / Twitter", value: 24 },
        { label: "LinkedIn", value: 19 },
      ],
    },
  ],
};

const palette = [
  "#2563eb",
  "#10b981",
  "#f59e0b",
  "#e53e3e",
  "#8b5cf6",
  "#0ea5e9",
];

function AnalystDashboard() {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const selected = useMemo(
    () => surveys.find((s) => s.id === selectedId) ?? null,
    [selectedId]
  );

  return (
    <div className="min-h-dvh bg-background pb-28 text-accent">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-background/90 backdrop-blur">
        <div className="mx-auto flex w-full max-w-md flex-col gap-3 px-4 pt-4 pb-3">
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-success/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-success">
              Painel BI
            </span>
            <div className="grid h-8 w-8 place-items-center rounded-full bg-accent text-[11px] font-bold text-white">
              AN
            </div>
          </div>
          <h1 className="font-display text-[22px] font-extrabold leading-tight">
            Painel do Analista
          </h1>
          <TopTabs />
        </div>
      </header>

      <main className="mx-auto w-full max-w-md px-4 pt-5">
        {!selected ? (
          <SurveyPicker onSelect={setSelectedId} />
        ) : (
          <ReportView
            survey={selected}
            questions={questionsBySurvey[selected.id] ?? []}
            onBack={() => setSelectedId(null)}
          />
        )}
      </main>
    </div>
  );
}

function SurveyPicker({ onSelect }: { onSelect: (id: number) => void }) {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="font-display text-lg font-bold">
          Pesquisas disponíveis
        </h2>
        <p className="text-xs text-slate-500">
          Selecione uma pesquisa para abrir o relatório dinâmico.
        </p>
      </div>
      <div className="space-y-3">
        {surveys.map((s) => (
          <button
            key={s.id}
            onClick={() => onSelect(s.id)}
            className="group w-full rounded-2xl border border-slate-200 bg-surface p-4 text-left shadow-sm transition hover:border-primary/40 hover:shadow-md"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  {s.category}
                </p>
                <p className="mt-1 text-sm font-semibold leading-snug">
                  {s.title}
                </p>
              </div>
              <span
                className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                  s.status === "Encerrada"
                    ? "bg-slate-200 text-slate-600"
                    : "bg-primary/10 text-primary"
                }`}
              >
                {s.status}
              </span>
            </div>
            <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500">
              <span>
                <span className="font-bold text-accent">
                  {s.responses.toLocaleString("pt-BR")}
                </span>{" "}
                respostas
              </span>
              <span>{s.finishedAt}</span>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}

function ReportView({
  survey,
  questions,
  onBack,
}: {
  survey: SurveyItem;
  questions: Question[];
  onBack: () => void;
}) {
  const [published, setPublished] = useState(false);
  return (
    <section className="space-y-4">
      <button
        onClick={onBack}
        className="text-[11px] font-bold uppercase tracking-wider text-slate-500 hover:text-accent"
      >
        ← voltar para pesquisas
      </button>

      <div className="rounded-2xl border border-slate-200 bg-surface p-4 shadow-sm">
        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
          {survey.category}
        </p>
        <h2 className="mt-1 font-display text-lg font-extrabold leading-tight">
          {survey.title}
        </h2>
        <p className="mt-1 text-[11px] text-slate-500">
          {survey.responses.toLocaleString("pt-BR")} respostas ·{" "}
          {survey.finishedAt}
        </p>
        <button
          onClick={() => setPublished((p) => !p)}
          className={`mt-3 w-full rounded-xl px-3 py-2.5 text-xs font-bold uppercase tracking-wide shadow-sm transition ${
            published
              ? "bg-success text-white"
              : "bg-gradient-to-r from-primary to-[#1e40af] text-white hover:brightness-110"
          }`}
        >
          {published
            ? "✓ Relatório publicado para o cliente"
            : "Aprovar e publicar relatório"}
        </button>
      </div>

      <FiltersPanel />

      <div className="space-y-4">
        {questions.map((q, i) => (
          <QuestionBlock key={q.id} q={q} index={i + 1} />
        ))}
      </div>
    </section>
  );
}

function FiltersPanel() {
  const [period, setPeriod] = useState("30d");
  const [gender, setGender] = useState("all");
  const [age, setAge] = useState("all");
  const [region, setRegion] = useState("all");
  const [race, setRace] = useState("all");
  const [religion, setReligion] = useState("all");

  const activeCross =
    (race !== "all" ? 1 : 0) +
    (religion !== "all" ? 1 : 0) +
    (gender !== "all" ? 1 : 0) +
    (age !== "all" ? 1 : 0);

  return (
    <div className="rounded-2xl border border-slate-200 bg-accent p-4 text-white shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-white/60">
            Cruzamentos Q1 × Q2
          </p>
          <p className="text-[10px] text-white/50">
            Filtre gráficos do <span className="font-bold text-white">Principal</span> pelo perfil coletado no <span className="font-bold text-amber-300">Screener</span>.
          </p>
        </div>
        <button
          onClick={() => {
            setGender("all"); setAge("all"); setRegion("all"); setRace("all"); setReligion("all");
          }}
          className="text-[10px] font-bold uppercase tracking-wider text-white/60 hover:text-white"
        >
          limpar
        </button>
      </div>

      <div className="mt-3 space-y-3">
        <div>
          <p className="mb-1.5 flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest text-amber-300">
            <span className="inline-block size-1.5 rounded-full bg-amber-400" />
            Screener (Q1)
            {activeCross > 0 && (
              <span className="rounded-full bg-amber-400/20 px-1.5 py-0.5 font-bold text-amber-200">
                {activeCross} ativo{activeCross === 1 ? "" : "s"}
              </span>
            )}
          </p>
          <div className="grid grid-cols-2 gap-2">
            <FilterSelect
              label="Raça / Cor"
              value={race}
              onChange={setRace}
              options={[
                { v: "all", l: "Todas" },
                { v: "branca", l: "Branca" },
                { v: "preta", l: "Preta" },
                { v: "parda", l: "Parda" },
                { v: "amarela", l: "Amarela" },
                { v: "indigena", l: "Indígena" },
              ]}
            />
            <FilterSelect
              label="Religião"
              value={religion}
              onChange={setReligion}
              options={[
                { v: "all", l: "Todas" },
                { v: "cat", l: "Católica" },
                { v: "ev", l: "Evangélica" },
                { v: "esp", l: "Espírita" },
                { v: "afro", l: "Matriz africana" },
                { v: "sem", l: "Sem religião" },
                { v: "outra", l: "Outra" },
              ]}
            />
            <FilterSelect
              label="Gênero"
              value={gender}
              onChange={setGender}
              options={[
                { v: "all", l: "Todos" },
                { v: "f", l: "Feminino" },
                { v: "m", l: "Masculino" },
                { v: "o", l: "Outro" },
              ]}
            />
            <FilterSelect
              label="Faixa etária"
              value={age}
              onChange={setAge}
              options={[
                { v: "all", l: "Todas" },
                { v: "16-24", l: "16–24" },
                { v: "25-39", l: "25–39" },
                { v: "40-59", l: "40–59" },
                { v: "60+", l: "60+" },
              ]}
            />
          </div>
        </div>

        <div>
          <p className="mb-1.5 flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest text-emerald-300">
            <span className="inline-block size-1.5 rounded-full bg-emerald-400" />
            Contexto (Principal · Q2)
          </p>
          <div className="grid grid-cols-2 gap-2">
            <FilterSelect
              label="Período"
              value={period}
              onChange={setPeriod}
              options={[
                { v: "7d", l: "Últimos 7 dias" },
                { v: "30d", l: "Últimos 30 dias" },
                { v: "90d", l: "Últimos 90 dias" },
              ]}
            />
            <FilterSelect
              label="Região"
              value={region}
              onChange={setRegion}
              options={[
                { v: "all", l: "Todas" },
                { v: "n", l: "Norte" },
                { v: "ne", l: "Nordeste" },
                { v: "co", l: "Centro-Oeste" },
                { v: "se", l: "Sudeste" },
                { v: "s", l: "Sul" },
              ]}
            />
          </div>
        </div>

        {activeCross > 0 && (
          <div className="rounded-lg border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-[10px] leading-snug text-amber-100">
            🔀 Exibindo o <span className="font-bold">Questionário Principal</span> cruzado com{" "}
            {race !== "all" && <span className="font-bold">raça {race} </span>}
            {religion !== "all" && <span className="font-bold">· religião {religion} </span>}
            {gender !== "all" && <span className="font-bold">· gênero {gender} </span>}
            {age !== "all" && <span className="font-bold">· idade {age} </span>}
            do Screener.
          </div>
        )}
      </div>
    </div>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { v: string; l: string }[];
}) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-[10px] font-bold uppercase tracking-wider text-white/50">
        {label}
      </span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-lg border border-white/10 bg-white/10 px-2 py-1.5 text-[11px] font-semibold text-white outline-none focus:border-white/30"
      >
        {options.map((o) => (
          <option key={o.v} value={o.v} className="text-accent">
            {o.l}
          </option>
        ))}
      </select>
    </label>
  );
}

function QuestionBlock({ q, index }: { q: Question; index: number }) {
  const [note, setNote] = useState("");
  const [saved, setSaved] = useState(false);

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-surface shadow-sm">
      <div className="border-b border-slate-100 p-4">
        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
          Pergunta {index} · {labelForType(q.type)}
        </p>
        <h3 className="mt-1 text-sm font-bold leading-snug">{q.title}</h3>
      </div>

      <div className="p-4">{renderChart(q)}</div>

      <div className="border-t border-slate-100 bg-slate-50/60 p-4">
        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
          Análise do analista
        </p>
        <textarea
          value={note}
          onChange={(e) => {
            setNote(e.target.value);
            setSaved(false);
          }}
          placeholder="Análise e interpretação dos dados observados..."
          className="mt-2 w-full resize-none rounded-xl border border-slate-200 bg-surface p-3 text-[13px] leading-relaxed outline-none focus:border-primary/40"
          rows={3}
        />
        <div className="mt-2 flex items-center justify-between">
          <div className="flex gap-1.5 text-slate-400">
            <button className="rounded-md px-1.5 text-xs font-bold hover:text-accent">
              B
            </button>
            <button className="rounded-md px-1.5 text-xs italic hover:text-accent">
              I
            </button>
            <button className="rounded-md px-1.5 text-xs underline hover:text-accent">
              U
            </button>
            <button className="rounded-md px-1.5 text-xs hover:text-accent">
              •
            </button>
          </div>
          <button
            onClick={() => setSaved(true)}
            className={`rounded-lg px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide transition ${
              saved
                ? "bg-success/10 text-success"
                : "bg-accent text-white hover:brightness-110"
            }`}
          >
            {saved ? "✓ Nota salva" : "Salvar nota"}
          </button>
        </div>
      </div>
    </div>
  );
}

function labelForType(t: QType) {
  if (t === "single") return "Escolha única";
  if (t === "multi") return "Múltipla escolha";
  if (t === "nps") return "NPS";
  return "Texto livre";
}

function renderChart(q: Question) {
  if (q.type === "single") return <PieChart data={q.data ?? []} />;
  if (q.type === "multi") return <BarChart data={q.data ?? []} />;
  if (q.type === "nps") return <NpsGauge score={q.nps ?? 0} />;
  return <WordCloud comments={q.comments ?? []} />;
}

function PieChart({ data }: { data: { label: string; value: number }[] }) {
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  let acc = 0;
  const stops = data
    .map((d, i) => {
      const start = (acc / total) * 100;
      acc += d.value;
      const end = (acc / total) * 100;
      return `${palette[i % palette.length]} ${start}% ${end}%`;
    })
    .join(", ");

  return (
    <div className="flex items-center gap-4">
      <div
        className="h-28 w-28 shrink-0 rounded-full shadow-inner"
        style={{ background: `conic-gradient(${stops})` }}
      >
        <div className="m-3 grid h-22 w-22 place-items-center rounded-full bg-surface">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            {total}%
          </span>
        </div>
      </div>
      <ul className="flex-1 space-y-1.5 text-[12px]">
        {data.map((d, i) => (
          <li key={d.label} className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2">
              <span
                className="h-2.5 w-2.5 rounded-sm"
                style={{ background: palette[i % palette.length] }}
              />
              <span className="text-slate-700">{d.label}</span>
            </span>
            <span className="font-bold text-accent">
              {Math.round((d.value / total) * 100)}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function BarChart({ data }: { data: { label: string; value: number }[] }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <div className="space-y-2.5">
      {data.map((d, i) => (
        <div key={d.label}>
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-semibold text-slate-700">{d.label}</span>
            <span className="font-bold text-accent">{d.value}%</span>
          </div>
          <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full"
              style={{
                width: `${(d.value / max) * 100}%`,
                background: palette[i % palette.length],
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function NpsGauge({ score }: { score: number }) {
  const pct = ((score + 100) / 200) * 100;
  const zone =
    score >= 50
      ? { label: "Excelente", color: "text-success" }
      : score >= 0
        ? { label: "Razoável", color: "text-warning" }
        : { label: "Crítico", color: "text-danger" };
  return (
    <div>
      <div className="flex items-end justify-between">
        <div>
          <p className="font-display text-4xl font-extrabold leading-none text-accent">
            {score > 0 ? `+${score}` : score}
          </p>
          <p className={`mt-1 text-[11px] font-bold uppercase tracking-wider ${zone.color}`}>
            {zone.label}
          </p>
        </div>
        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
          escala −100 a +100
        </p>
      </div>
      <div className="relative mt-4 h-3 overflow-hidden rounded-full bg-gradient-to-r from-danger via-warning to-success">
        <div
          className="absolute top-1/2 h-5 w-1 -translate-y-1/2 rounded-full bg-accent shadow-md"
          style={{ left: `${pct}%` }}
        />
      </div>
      <div className="mt-1 flex justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
        <span>−100</span>
        <span>0</span>
        <span>+100</span>
      </div>
    </div>
  );
}

function WordCloud({ comments }: { comments: string[] }) {
  const words = [
    { t: "transporte", s: 28 },
    { t: "segurança", s: 22 },
    { t: "saúde", s: 24 },
    { t: "rápido", s: 16 },
    { t: "atendimento", s: 20 },
    { t: "limpeza", s: 14 },
    { t: "educação", s: 18 },
    { t: "fila", s: 12 },
    { t: "preço", s: 14 },
    { t: "qualidade", s: 19 },
  ];
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-xl bg-slate-50 p-4">
        {words.map((w, i) => (
          <span
            key={w.t}
            className="font-display font-bold leading-tight"
            style={{
              fontSize: `${w.s}px`,
              color: palette[i % palette.length],
            }}
          >
            {w.t}
          </span>
        ))}
      </div>
      <div className="max-h-40 space-y-1.5 overflow-y-auto rounded-xl border border-slate-100 p-2">
        {comments.map((c, i) => (
          <p
            key={i}
            className="rounded-lg bg-slate-50 px-3 py-2 text-[12px] leading-snug text-slate-700"
          >
            “{c}”
          </p>
        ))}
      </div>
    </div>
  );
}
