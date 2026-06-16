import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { TopTabs } from "@/components/top-tabs";

export const Route = createFileRoute("/cliente")({
  head: () => ({
    meta: [
      { title: "Portal do Cliente — Relatório Executivo" },
      {
        name: "description",
        content:
          "Portal executivo do cliente: relatório final com resumo, gráficos e análises do especialista.",
      },
    ],
  }),
  component: ClientPortal,
});

const palette = ["#0f3d4b", "#1f6f8b", "#4ea3b8", "#c9a76b", "#8a8f99"];

type Insight = {
  id: string;
  chart: "pie" | "bar" | "nps";
  title: string;
  subtitle: string;
  data: { label: string; value: number }[];
  npsScore?: number;
  analystNote: string;
  noteAuthor: string;
};

const insights: Insight[] = [
  {
    id: "i1",
    chart: "pie",
    title: "Satisfação Geral com o Atendimento",
    subtitle: "Base: 1.284 respondentes — pergunta única",
    data: [
      { label: "Muito satisfeito", value: 38 },
      { label: "Satisfeito", value: 31 },
      { label: "Neutro", value: 14 },
      { label: "Insatisfeito", value: 11 },
      { label: "Muito insatisfeito", value: 6 },
    ],
    analystNote:
      "Observa-se que 69% da base se declara satisfeita ou muito satisfeita, um avanço de 7 p.p. em relação à onda anterior. A maior parte do ganho vem do público entre 35 e 49 anos, sugerindo que as melhorias no canal de atendimento telefônico estão sendo percebidas pelo segmento de maior recorrência de uso.",
    noteAuthor: "Juliana Dias · Analista sênior",
  },
  {
    id: "i2",
    chart: "bar",
    title: "Atributos mais valorizados pelo cliente",
    subtitle: "Múltipla escolha — até 3 opções por respondente",
    data: [
      { label: "Rapidez no atendimento", value: 64 },
      { label: "Clareza das informações", value: 52 },
      { label: "Solução no primeiro contato", value: 47 },
      { label: "Cordialidade da equipe", value: 39 },
      { label: "Disponibilidade do canal digital", value: 28 },
    ],
    analystNote:
      "A 'rapidez no atendimento' segue como driver número um da percepção positiva. Recomenda-se manter o monitoramento do TMA como KPI primário e priorizar investimentos no autoatendimento digital, atributo em ascensão entre o público jovem (18-29).",
    noteAuthor: "Juliana Dias · Analista sênior",
  },
  {
    id: "i3",
    chart: "nps",
    title: "NPS — Net Promoter Score",
    subtitle: "Cálculo padrão: % Promotores − % Detratores",
    data: [
      { label: "Promotores (9-10)", value: 54 },
      { label: "Neutros (7-8)", value: 28 },
      { label: "Detratores (0-6)", value: 18 },
    ],
    npsScore: 36,
    analystNote:
      "O NPS de 36 posiciona a marca na zona de Qualidade, com margem clara para alcançar a zona de Excelência (>50). O principal ponto de atrito apontado pelos detratores é o tempo de resposta em pós-venda — frente de atuação prioritária para o próximo ciclo.",
    noteAuthor: "Juliana Dias · Analista sênior",
  },
];

function ClientPortal() {
  const reportRef = useRef<HTMLDivElement>(null);
  const [exporting, setExporting] = useState(false);

  async function handleExportPdf() {
    if (!reportRef.current || exporting) return;
    setExporting(true);
    try {
      const [{ default: jsPDF }, { default: html2canvas }] = await Promise.all([
        import("jspdf"),
        import("html2canvas-pro"),
      ]);
      const canvas = await html2canvas(reportRef.current, {
        scale: 2,
        backgroundColor: "#f5f3ee",
        useCORS: true,
      });
      const imgData = canvas.toDataURL("image/jpeg", 0.95);
      const pdf = new jsPDF({ unit: "pt", format: "a4", orientation: "portrait" });
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const margin = 24;
      const imgW = pageW - margin * 2;
      const imgH = (canvas.height * imgW) / canvas.width;

      let heightLeft = imgH;
      let position = margin;
      pdf.addImage(imgData, "JPEG", margin, position, imgW, imgH);
      heightLeft -= pageH - margin * 2;
      while (heightLeft > 0) {
        position = margin - (imgH - heightLeft);
        pdf.addPage();
        pdf.addImage(imgData, "JPEG", margin, position, imgW, imgH);
        heightLeft -= pageH - margin * 2;
      }
      pdf.save("relatorio-executivo-acme-2026.pdf");
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="min-h-dvh bg-[#f5f3ee] text-slate-900">
      <div ref={reportRef} className="mx-auto max-w-6xl px-4 py-6 lg:px-8 lg:py-10">
        {/* Top tabs (nav) */}
        <div className="mb-6 print:hidden" data-html2canvas-ignore="true">
          <TopTabs />
        </div>

        {/* Header card */}
        <header className="rounded-2xl border border-slate-200 bg-white px-6 py-6 shadow-sm lg:px-10 lg:py-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-5">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#0f3d4b] text-base font-bold tracking-wider text-white shadow-md">
                AC
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                  Acme Corporation · Portal Executivo
                </p>
                <h1 className="mt-1 text-xl font-semibold leading-tight text-slate-900 lg:text-2xl">
                  Pesquisa de Satisfação e NPS — 2º Semestre / 2026
                </h1>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-emerald-700 ring-1 ring-emerald-200">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    Relatório Concluído
                  </span>
                  <span className="text-[12px] text-slate-500">
                    Publicado em 16 jun. 2026 · v. 1.0
                  </span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-2 sm:flex-row lg:flex-shrink-0" data-html2canvas-ignore="true">
              <button
                onClick={handleExportPdf}
                disabled={exporting}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0f3d4b] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#0a2e3a] disabled:cursor-wait disabled:opacity-70"
              >
                <DownloadIcon />
                {exporting ? "Gerando PDF…" : "Exportar Relatório (PDF)"}
              </button>
              <button className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:border-[#0f3d4b] hover:text-[#0f3d4b]">
                <SheetIcon />
                Baixar Dados Brutos (Excel/CSV)
              </button>
            </div>
          </div>
        </header>

        {/* Executive summary */}
        <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <SummaryCard
            label="Total de Respondentes"
            value="1.284"
            hint="amostra válida ponderada"
          />
          <SummaryCard
            label="Período da Coleta"
            value="12 mai – 04 jun"
            hint="24 dias de campo · 2026"
          />
          <SummaryCard
            label="Margem de Erro"
            value="± 2,7%"
            hint="nível de confiança 95%"
          />
          <SummaryCard
            label="Índice NPS Geral"
            value="36"
            hint="zona de qualidade"
            accent
          />
        </section>

        {/* Report body */}
        <section className="mt-8 space-y-8">
          <div className="flex items-baseline justify-between border-b border-slate-200 pb-2">
            <h2 className="text-sm font-bold uppercase tracking-[0.18em] text-slate-700">
              Resultados e Análise do Especialista
            </h2>
            <span className="text-[11px] uppercase tracking-wider text-slate-400">
              {insights.length} blocos
            </span>
          </div>

          {insights.map((ins, idx) => (
            <InsightBlock key={ins.id} insight={ins} index={idx + 1} />
          ))}
        </section>

        {/* Footer */}
        <footer className="mt-10 rounded-xl border border-slate-200 bg-white px-6 py-5 text-[12px] text-slate-500">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <span>
              Relatório elaborado pela equipe de inteligência de mercado · uso
              exclusivo do cliente.
            </span>
            <span className="font-semibold text-slate-600">
              Confidencial — não redistribuir.
            </span>
          </div>
        </footer>
      </div>
    </div>
  );
}

function SummaryCard({
  label,
  value,
  hint,
  accent,
}: {
  label: string;
  value: string;
  hint: string;
  accent?: boolean;
}) {
  return (
    <div
      className={`relative overflow-hidden rounded-2xl border bg-white px-5 py-5 shadow-sm transition-shadow hover:shadow-md ${
        accent ? "border-[#c9a76b]" : "border-slate-200"
      }`}
    >
      {accent && (
        <span className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-[#c9a76b] to-[#a8864a]" />
      )}
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
        {label}
      </p>
      <p
        className={`mt-3 text-3xl font-semibold tracking-tight ${
          accent ? "text-[#a8864a]" : "text-slate-900"
        }`}
      >
        {value}
      </p>
      <p className="mt-1.5 text-[12px] text-slate-500">{hint}</p>
    </div>
  );
}

function InsightBlock({ insight, index }: { insight: Insight; index: number }) {
  return (
    <article className="space-y-4">
      <div className="flex items-center gap-3">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0f3d4b] text-[12px] font-bold text-white">
          {index}
        </span>
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            {insight.title}
          </h3>
          <p className="text-[12px] text-slate-500">{insight.subtitle}</p>
        </div>
      </div>

      {/* Chart card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        {insight.chart === "pie" && <PieChart data={insight.data} />}
        {insight.chart === "bar" && <BarChart data={insight.data} />}
        {insight.chart === "nps" && (
          <NpsChart data={insight.data} score={insight.npsScore!} />
        )}
      </div>

      {/* Analyst note */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white px-6 py-5 shadow-sm">
        <span className="absolute inset-y-0 left-0 w-1.5 bg-gradient-to-b from-[#1f6f8b] to-[#0f3d4b]" />
        <div className="pl-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-6 items-center rounded-full bg-[#0f3d4b]/5 px-2.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#0f3d4b]">
              Análise do Especialista
            </span>
            <span className="text-[11px] text-slate-400">somente leitura</span>
          </div>
          <p className="mt-3 text-[14px] leading-relaxed text-slate-700">
            {insight.analystNote}
          </p>
          <p className="mt-3 text-[12px] font-medium text-slate-500">
            — {insight.noteAuthor}
          </p>
        </div>
      </div>
    </article>
  );
}

/* ---------- Charts ---------- */

function PieChart({ data }: { data: { label: string; value: number }[] }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  let acc = 0;
  const segments = data.map((d, i) => {
    const start = (acc / total) * 360;
    acc += d.value;
    const end = (acc / total) * 360;
    return { ...d, start, end, color: palette[i % palette.length] };
  });
  const gradient = segments
    .map((s) => `${s.color} ${s.start}deg ${s.end}deg`)
    .join(", ");

  return (
    <div className="flex flex-col items-center gap-8 md:flex-row md:items-center">
      <div className="relative h-44 w-44 flex-shrink-0">
        <div
          className="h-44 w-44 rounded-full shadow-inner"
          style={{ background: `conic-gradient(${gradient})` }}
        />
        <div className="absolute inset-6 flex flex-col items-center justify-center rounded-full bg-white shadow-sm">
          <p className="text-[10px] uppercase tracking-wider text-slate-400">
            base
          </p>
          <p className="text-xl font-semibold text-slate-900">{total}%</p>
        </div>
      </div>
      <ul className="grid flex-1 grid-cols-1 gap-2.5 sm:grid-cols-2">
        {segments.map((s) => (
          <li key={s.label} className="flex items-center gap-3">
            <span
              className="h-2.5 w-2.5 flex-shrink-0 rounded-sm"
              style={{ background: s.color }}
            />
            <span className="flex-1 text-[13px] text-slate-700">{s.label}</span>
            <span className="text-[13px] font-semibold text-slate-900">
              {s.value}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function BarChart({ data }: { data: { label: string; value: number }[] }) {
  const max = Math.max(...data.map((d) => d.value));
  return (
    <ul className="space-y-3.5">
      {data.map((d, i) => (
        <li key={d.label}>
          <div className="flex items-baseline justify-between text-[13px]">
            <span className="font-medium text-slate-700">{d.label}</span>
            <span className="font-semibold text-slate-900">{d.value}%</span>
          </div>
          <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${(d.value / max) * 100}%`,
                background: palette[i % palette.length],
              }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

function NpsChart({
  data,
  score,
}: {
  data: { label: string; value: number }[];
  score: number;
}) {
  return (
    <div className="flex flex-col gap-6 md:flex-row md:items-center">
      <div className="flex flex-col items-center justify-center rounded-xl bg-gradient-to-br from-[#0f3d4b] to-[#1f6f8b] px-8 py-6 text-white md:w-52">
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/70">
          NPS Geral
        </p>
        <p className="mt-1 text-5xl font-semibold tracking-tight">{score}</p>
        <p className="mt-2 text-[11px] font-medium uppercase tracking-wider text-[#c9a76b]">
          Zona de Qualidade
        </p>
      </div>
      <div className="flex-1 space-y-3">
        {data.map((d, i) => {
          const color = ["#16a34a", "#c9a76b", "#dc2626"][i] ?? palette[i];
          return (
            <div key={d.label}>
              <div className="flex items-baseline justify-between text-[13px]">
                <span className="font-medium text-slate-700">{d.label}</span>
                <span className="font-semibold text-slate-900">{d.value}%</span>
              </div>
              <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full"
                  style={{ width: `${d.value}%`, background: color }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- Icons ---------- */

function DownloadIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  );
}

function SheetIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <line x1="3" y1="9" x2="21" y2="9" />
      <line x1="3" y1="15" x2="21" y2="15" />
      <line x1="9" y1="3" x2="9" y2="21" />
      <line x1="15" y1="3" x2="15" y2="21" />
    </svg>
  );
}
