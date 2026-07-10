import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { TopTabs } from "@/components/top-tabs";

export const Route = createFileRoute("/criador")({
  head: () => ({
    meta: [
      { title: "Dashboard do Criador — Plataforma de Pesquisa" },
      {
        name: "description",
        content:
          "Gerencie suas pesquisas, acompanhe respostas e monte questionários no Estúdio de Criação.",
      },
    ],
  }),
  component: CreatorDashboard,
});

type SurveyStatus = "Ativa" | "Pausada" | "Rascunho";

type Survey = {
  id: number;
  title: string;
  category: string;
  status: SurveyStatus;
  responses: number;
  updatedAt: string;
};

const initialSurveys: Survey[] = [
  {
    id: 1,
    title: "Satisfação com Transporte Público",
    category: "Mobilidade urbana",
    status: "Ativa",
    responses: 1284,
    updatedAt: "atualizada há 2h",
  },
  {
    id: 2,
    title: "Intenção de Voto — Capital",
    category: "Política · Eleições 2026",
    status: "Ativa",
    responses: 3917,
    updatedAt: "atualizada há 18m",
  },
  {
    id: 3,
    title: "Avaliação Pós-Atendimento",
    category: "NPS · Varejo",
    status: "Pausada",
    responses: 642,
    updatedAt: "atualizada ontem",
  },
  {
    id: 4,
    title: "Hábitos de Consumo Digital",
    category: "Comportamento",
    status: "Rascunho",
    responses: 0,
    updatedAt: "criada há 3 dias",
  },
];

type QType =
  | "single"
  | "multi"
  | "text"
  | "scale"
  | "nps"
  | "matrix"
  | "yesno";

const questionTypes: { id: QType; label: string; hint: string; icon: string }[] = [
  { id: "single", label: "Escolha Única", hint: "Uma opção entre várias", icon: "◉" },
  { id: "multi", label: "Múltipla Escolha", hint: "Várias opções", icon: "▣" },
  { id: "text", label: "Texto Livre", hint: "Resposta aberta", icon: "¶" },
  { id: "scale", label: "Escala Linear", hint: "De 1 a 5 / 1 a 10", icon: "⎯" },
  { id: "nps", label: "NPS", hint: "Net Promoter Score", icon: "★" },
  { id: "matrix", label: "Matriz", hint: "Grade de avaliação", icon: "▦" },
  { id: "yesno", label: "Sim / Não", hint: "Resposta binária", icon: "⊕" },
];

type Stage = "screener" | "main";

type Question = {
  id: number;
  type: QType;
  label: string;
  stage: Stage;
  options?: string[];
  skipLogic?: boolean;
  skipMap?: Record<string, string>; // option -> next question id ("end" to finish)
};

const statusTone: Record<SurveyStatus, string> = {
  Ativa: "bg-success/10 text-success",
  Pausada: "bg-warning/10 text-warning",
  Rascunho: "bg-slate-200 text-slate-500",
};

function CreatorDashboard() {
  const [surveys] = useState<Survey[]>(initialSurveys);
  const [studioOpen, setStudioOpen] = useState(false);
  const [distributeFor, setDistributeFor] = useState<Survey | null>(null);

  return (
    <div className="flex min-h-screen flex-col bg-bg text-slate-900">
      <header className="sticky top-0 z-10 space-y-3 border-b border-slate-200 bg-surface/80 px-5 py-4 backdrop-blur-md">
        <div className="flex items-center justify-between">
          <div>
            <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-primary">
              <span className="inline-block size-1.5 rounded-full bg-primary" />
              Workspace
            </p>
            <h1 className="font-display text-lg font-extrabold leading-tight text-accent">
              Dashboard do Criador
            </h1>
          </div>
          <div className="grid size-10 place-items-center rounded-full border border-primary/20 bg-primary/10 font-bold text-primary">
            JD
          </div>
        </div>
        <TopTabs />
      </header>

      <main className="flex-1 space-y-6 px-5 py-6 pb-28">
        <section className="grid grid-cols-3 gap-3">
          <MiniKpi label="Pesquisas" value={String(surveys.length)} />
          <MiniKpi
            label="Ativas"
            value={String(surveys.filter((s) => s.status === "Ativa").length)}
            accent="text-success"
          />
          <MiniKpi
            label="Respostas"
            value={surveys
              .reduce((a, s) => a + s.responses, 0)
              .toLocaleString("pt-BR")}
            accent="text-primary"
          />
        </section>

        <button
          type="button"
          onClick={() => setStudioOpen(true)}
          className="group relative w-full overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-indigo-700 p-5 text-left text-primary-foreground shadow-lg shadow-primary/25 transition-transform active:scale-[0.99]"
        >
          <div className="absolute -right-6 -top-6 size-32 rounded-full bg-white/10 blur-2xl" />
          <p className="text-[10px] font-bold uppercase tracking-widest text-white/70">
            Começar do zero
          </p>
          <p className="mt-1 font-display text-xl font-extrabold leading-tight">
            + Nova Pesquisa
          </p>
          <p className="mt-1 text-xs text-white/80">
            Abra o Estúdio de Criação e monte seu questionário.
          </p>
        </button>

        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-sm font-bold uppercase tracking-tight text-accent">
              Suas Pesquisas
            </h2>
            <span className="rounded bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-500">
              {surveys.length} total
            </span>
          </div>

          <div className="space-y-3">
            {surveys.map((s) => (
              <SurveyCard key={s.id} survey={s} onDistribute={() => setDistributeFor(s)} />
            ))}
          </div>
        </section>
      </main>

      {studioOpen && <CreationStudio onClose={() => setStudioOpen(false)} />}
      {distributeFor && (
        <DistributionPanel survey={distributeFor} onClose={() => setDistributeFor(null)} />
      )}
    </div>
  );
}

function MiniKpi({
  label,
  value,
  accent = "text-accent",
}: {
  label: string;
  value: string;
  accent?: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-surface p-3 shadow-sm">
      <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
        {label}
      </p>
      <p
        className={`mt-1 font-display text-xl font-extrabold tabular-nums ${accent}`}
      >
        {value}
      </p>
    </div>
  );
}

function SurveyCard({ survey, onDistribute }: { survey: Survey; onDistribute: () => void }) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-surface p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
            {survey.category}
          </p>
          <h3 className="mt-0.5 font-display text-base font-extrabold leading-tight text-accent">
            {survey.title}
          </h3>
        </div>
        <span
          className={`shrink-0 rounded-md px-2 py-1 text-[10px] font-bold uppercase tracking-wide ${statusTone[survey.status]}`}
        >
          {survey.status}
        </span>
      </div>

      <div className="mt-3 flex items-end justify-between border-t border-slate-100 pt-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
            Respostas
          </p>
          <p className="font-display text-2xl font-extrabold tabular-nums text-accent">
            {survey.responses.toLocaleString("pt-BR")}
          </p>
        </div>
        <p className="pb-1 text-[10px] text-slate-400">{survey.updatedAt}</p>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2">
        <CardAction label="Editar" />
        <CardAction label="Resultados" />
        <CardAction label="QR / Link" variant="primary" />
      </div>

      <button
        type="button"
        onClick={onDistribute}
        className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-emerald-600 via-sky-600 to-indigo-600 px-3 py-2.5 text-[11px] font-bold uppercase tracking-wider text-white shadow-sm shadow-sky-600/20 transition-transform active:scale-[0.98]"
      >
        <span className="grid size-4 place-items-center rounded-sm bg-white/20 text-[10px]">⇪</span>
        Distribuir Pesquisa
      </button>
    </div>
  );
}

function CardAction({
  label,
  variant = "ghost",
}: {
  label: string;
  variant?: "ghost" | "primary";
}) {
  const styles =
    variant === "primary"
      ? "border-primary/30 bg-primary/10 text-primary hover:bg-primary/20"
      : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100";
  return (
    <button
      type="button"
      className={`rounded-lg border px-2 py-2 text-[10px] font-bold uppercase tracking-wide transition-colors active:scale-[0.98] ${styles}`}
    >
      {label}
    </button>
  );
}

/* ---------------- Creation Studio Modal ---------------- */

function CreationStudio({ onClose }: { onClose: () => void }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [picker, setPicker] = useState(false);
  const [activeStage, setActiveStage] = useState<Stage>("screener");

  const stageQuestions = questions.filter((q) => q.stage === activeStage);

  const addQuestion = (type: QType) => {
    const meta = questionTypes.find((q) => q.id === type)!;
    const defaultOptions =
      type === "single" || type === "multi"
        ? ["Opção A", "Opção B", "Opção C"]
        : type === "yesno"
          ? ["Sim", "Não"]
          : undefined;
    setQuestions((prev) => {
      const count = prev.filter((q) => q.stage === activeStage).length;
      return [
        ...prev,
        {
          id: Date.now(),
          type,
          stage: activeStage,
          label: `Pergunta ${count + 1} · ${meta.label}`,
          options: defaultOptions,
          skipLogic: false,
          skipMap: {},
        },
      ];
    });
    setPicker(false);
  };

  const updateQuestion = (id: number, patch: Partial<Question>) =>
    setQuestions((prev) => prev.map((q) => (q.id === id ? { ...q, ...patch } : q)));

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-bg">
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-surface/90 px-5 py-4 backdrop-blur-md">
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-600 hover:bg-slate-100"
        >
          ← Fechar
        </button>
        <div className="text-center">
          <p className="text-[10px] font-bold uppercase tracking-widest text-primary">
            Estúdio de Criação
          </p>
          <p className="font-display text-sm font-extrabold text-accent">
            Nova Pesquisa
          </p>
        </div>
        <button
          type="button"
          className="rounded-lg bg-primary px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide text-primary-foreground shadow-sm hover:bg-primary/90"
        >
          Salvar
        </button>
      </header>

      <main className="flex-1 space-y-5 overflow-y-auto px-5 py-6 pb-28">
        <section className="space-y-3 rounded-2xl border border-slate-100 bg-surface p-4 shadow-sm">
          <div>
            <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Título da pesquisa
            </label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Avaliação do novo app municipal"
              className="mt-1 w-full rounded-lg border border-slate-200 bg-bg px-3 py-2.5 font-display text-base font-bold text-accent placeholder:font-sans placeholder:text-sm placeholder:font-normal placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Descrição
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              placeholder="Conte ao respondente sobre o objetivo da pesquisa…"
              className="mt-1 w-full resize-none rounded-lg border border-slate-200 bg-bg px-3 py-2 text-sm text-slate-700 placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
        </section>

        <section>
          {/* Stage tabs */}
          <div className="mb-3 grid grid-cols-2 gap-2 rounded-2xl border border-slate-200 bg-slate-100 p-1">
            {(
              [
                { id: "screener" as Stage, title: "Aba 1 · Qualificação", hint: "Screener" },
                { id: "main" as Stage, title: "Aba 2 · Principal", hint: "Pesquisa" },
              ]
            ).map((t) => {
              const active = activeStage === t.id;
              const count = questions.filter((q) => q.stage === t.id).length;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveStage(t.id)}
                  className={`flex flex-col items-start rounded-xl px-3 py-2 text-left transition-all ${
                    active
                      ? t.id === "screener"
                        ? "bg-amber-500 text-white shadow-sm shadow-amber-500/30"
                        : "bg-primary text-primary-foreground shadow-sm shadow-primary/30"
                      : "text-slate-500 hover:bg-white/60"
                  }`}
                >
                  <span className="text-[9px] font-bold uppercase tracking-widest opacity-80">
                    {t.hint}
                  </span>
                  <span className="text-[11px] font-extrabold leading-tight">{t.title}</span>
                  <span className={`mt-1 rounded px-1.5 py-0.5 text-[9px] font-bold ${active ? "bg-white/25" : "bg-slate-200 text-slate-500"}`}>
                    {count} pergunta{count === 1 ? "" : "s"}
                  </span>
                </button>
              );
            })}
          </div>

          <div className={`mb-3 flex items-start gap-2 rounded-xl border px-3 py-2 text-[11px] leading-snug ${
            activeStage === "screener"
              ? "border-amber-200 bg-amber-50 text-amber-800"
              : "border-primary/20 bg-primary/5 text-primary"
          }`}>
            <span className="mt-0.5">{activeStage === "screener" ? "🎯" : "📊"}</span>
            <span>
              {activeStage === "screener"
                ? "Perguntas de perfil (raça/cor, religião, faixa etária…) usadas para validar cotas antes de liberar a pesquisa principal."
                : "Questionário principal — respondido apenas por quem passou pelo screener."}
            </span>
          </div>

          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-sm font-bold uppercase tracking-tight text-accent">
              Perguntas
            </h2>
            <span className="rounded bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-500">
              {stageQuestions.length}
            </span>
          </div>

          <div className="space-y-3">
            {stageQuestions.length === 0 && (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-surface/60 p-6 text-center">
                <p className="text-xs text-slate-500">
                  Nenhuma pergunta nesta aba ainda. Comece adicionando uma abaixo.
                </p>
              </div>
            )}

            {stageQuestions.map((q, i) => (
              <QuestionPreview
                key={q.id}
                q={q}
                index={i + 1}
                allQuestions={stageQuestions}
                onUpdate={(patch) => updateQuestion(q.id, patch)}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => setPicker(true)}
            className="mt-4 w-full rounded-2xl border-2 border-dashed border-primary/40 bg-primary/5 px-4 py-4 text-sm font-bold text-primary transition-colors hover:bg-primary/10"
          >
            + Adicionar Pergunta ({activeStage === "screener" ? "Qualificação" : "Principal"})
          </button>
        </section>
      </main>

      {picker && (
        <TypePicker onPick={addQuestion} onClose={() => setPicker(false)} />
      )}
    </div>
  );
}

function TypePicker({
  onPick,
  onClose,
}: {
  onPick: (t: QType) => void;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-accent/40 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-t-3xl bg-surface p-5 pb-8 shadow-2xl">
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-slate-200" />
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-display text-base font-extrabold text-accent">
            Tipo de pergunta
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-[11px] font-bold uppercase tracking-wide text-slate-400"
          >
            Cancelar
          </button>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {questionTypes.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => onPick(t.id)}
              className="flex flex-col items-start gap-1 rounded-xl border border-slate-200 bg-bg p-3 text-left transition-colors hover:border-primary/40 hover:bg-primary/5"
            >
              <span className="grid size-7 place-items-center rounded-md bg-primary/10 text-primary">
                {t.icon}
              </span>
              <span className="text-xs font-bold text-accent">{t.label}</span>
              <span className="text-[10px] text-slate-500">{t.hint}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function QuestionPreview({
  q,
  index,
  allQuestions,
  onUpdate,
}: {
  q: Question;
  index: number;
  allQuestions: Question[];
  onUpdate: (patch: Partial<Question>) => void;
}) {
  const canSkip = q.type === "single" || q.type === "yesno" || q.type === "multi";
  const options = q.options ?? [];
  const followUps = allQuestions.slice(allQuestions.findIndex((x) => x.id === q.id) + 1);

  return (
    <div className="rounded-2xl border border-slate-100 bg-surface p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
          Pergunta {index} ·{" "}
          {questionTypes.find((t) => t.id === q.type)?.label}
        </span>
        <span className="grid size-6 place-items-center rounded-md bg-primary/10 text-primary">
          {questionTypes.find((t) => t.id === q.type)?.icon}
        </span>
      </div>
      <p className="font-display text-sm font-extrabold text-accent">{q.label}</p>
      <div className="mt-3">{renderPreview(q.type)}</div>

      {canSkip && (
        <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
          <button
            type="button"
            onClick={() => onUpdate({ skipLogic: !q.skipLogic })}
            className="flex w-full items-center justify-between text-left"
          >
            <span className="flex items-center gap-2">
              <span className="grid size-5 place-items-center rounded-md bg-primary/10 text-[11px] font-bold text-primary">
                ⇣
              </span>
              <span className="text-[11px] font-bold uppercase tracking-wider text-accent">
                Configurar Lógica de Salto
              </span>
            </span>
            <span
              className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                q.skipLogic ? "bg-primary" : "bg-slate-300"
              }`}
            >
              <span
                className={`inline-block size-4 transform rounded-full bg-white shadow transition-transform ${
                  q.skipLogic ? "translate-x-4" : "translate-x-0.5"
                }`}
              />
            </span>
          </button>

          {q.skipLogic && (
            <div className="mt-3 space-y-2">
              <p className="text-[10px] text-slate-500">
                Defina qual será a próxima pergunta de acordo com a resposta.
              </p>
              {options.map((opt) => (
                <div
                  key={opt}
                  className="flex items-center gap-2 rounded-lg border border-slate-200 bg-surface px-2.5 py-2"
                >
                  <span className="flex-1 truncate text-[11px] font-semibold text-slate-700">
                    Se responder: <span className="text-accent">{opt}</span>
                  </span>
                  <span className="text-slate-400">→</span>
                  <select
                    value={q.skipMap?.[opt] ?? ""}
                    onChange={(e) =>
                      onUpdate({
                        skipMap: { ...(q.skipMap ?? {}), [opt]: e.target.value },
                      })
                    }
                    className="rounded-md border border-slate-200 bg-bg px-2 py-1 text-[11px] font-semibold text-accent outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  >
                    <option value="">Próxima na ordem</option>
                    {followUps.map((fq, fi) => (
                      <option key={fq.id} value={String(fq.id)}>
                        Ir para P{allQuestions.indexOf(fq) + 1}
                        {fq.label ? ` · ${fq.label.slice(0, 22)}` : ""}
                        {fi === 0 ? " (próxima)" : ""}
                      </option>
                    ))}
                    <option value="end">Encerrar pesquisa</option>
                  </select>
                </div>
              ))}
              {options.length === 0 && (
                <p className="rounded-md border border-dashed border-slate-200 bg-surface px-2 py-2 text-center text-[10px] text-slate-400">
                  Adicione opções de resposta para configurar o salto.
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function renderPreview(type: QType) {
  if (type === "single") {
    return (
      <div className="space-y-2">
        {["Opção A", "Opção B", "Opção C"].map((o) => (
          <div
            key={o}
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-bg px-3 py-2"
          >
            <span className="size-3.5 rounded-full border-2 border-slate-300" />
            <span className="text-xs text-slate-600">{o}</span>
          </div>
        ))}
      </div>
    );
  }
  if (type === "multi") {
    return (
      <div className="space-y-2">
        {["Opção 1", "Opção 2", "Opção 3"].map((o) => (
          <div
            key={o}
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-bg px-3 py-2"
          >
            <span className="size-3.5 rounded-sm border-2 border-slate-300" />
            <span className="text-xs text-slate-600">{o}</span>
          </div>
        ))}
      </div>
    );
  }
  if (type === "text") {
    return (
      <div className="rounded-lg border border-slate-200 bg-bg px-3 py-3 text-xs text-slate-400">
        Resposta do entrevistado aqui…
      </div>
    );
  }
  if (type === "scale") {
    return (
      <div className="flex items-center justify-between gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            className="grid h-9 flex-1 place-items-center rounded-lg border border-slate-200 bg-bg text-xs font-bold text-slate-600"
          >
            {n}
          </button>
        ))}
      </div>
    );
  }
  if (type === "nps") {
    return (
      <div className="grid grid-cols-11 gap-1">
        {Array.from({ length: 11 }).map((_, n) => (
          <button
            key={n}
            type="button"
            className={`grid h-8 place-items-center rounded text-[10px] font-bold ${
              n <= 6
                ? "bg-danger/10 text-danger"
                : n <= 8
                  ? "bg-warning/10 text-warning"
                  : "bg-success/10 text-success"
            }`}
          >
            {n}
          </button>
        ))}
      </div>
    );
  }
  if (type === "matrix") {
    return (
      <div className="overflow-hidden rounded-lg border border-slate-200">
        <div className="grid grid-cols-4 bg-slate-50 px-2 py-1.5 text-[10px] font-bold uppercase tracking-wide text-slate-400">
          <span />
          <span className="text-center">Ruim</span>
          <span className="text-center">Ok</span>
          <span className="text-center">Ótimo</span>
        </div>
        {["Item A", "Item B"].map((row) => (
          <div
            key={row}
            className="grid grid-cols-4 items-center border-t border-slate-100 px-2 py-2 text-xs text-slate-600"
          >
            <span>{row}</span>
            {[0, 1, 2].map((c) => (
              <span key={c} className="mx-auto size-3.5 rounded-full border-2 border-slate-300" />
            ))}
          </div>
        ))}
      </div>
    );
  }
  // yesno
  return (
    <div className="grid grid-cols-2 gap-2">
      <button
        type="button"
        className="rounded-lg border border-success/30 bg-success/10 py-2 text-xs font-bold uppercase text-success"
      >
        Sim
      </button>
      <button
        type="button"
        className="rounded-lg border border-danger/30 bg-danger/10 py-2 text-xs font-bold uppercase text-danger"
      >
        Não
      </button>
    </div>
  );
}

/* ---------------- Distribution Panel ---------------- */

type Channel = "whatsapp" | "telegram" | "sms";

const channelMeta: Record<
  Channel,
  { label: string; tag: string; brand: string; ring: string; icon: React.ReactNode }
> = {
  whatsapp: {
    label: "WhatsApp",
    tag: "wa",
    brand: "bg-[#25D366] text-white",
    ring: "ring-emerald-400/30",
    icon: (
      <span className="grid size-5 place-items-center rounded-full bg-white/20 font-black text-white">
        W
      </span>
    ),
  },
  telegram: {
    label: "Telegram",
    tag: "tg",
    brand: "bg-[#229ED9] text-white",
    ring: "ring-sky-400/30",
    icon: (
      <span className="grid size-5 place-items-center rounded-full bg-white/20 font-black text-white">
        ✈
      </span>
    ),
  },
  sms: {
    label: "SMS",
    tag: "sms",
    brand: "bg-violet-600 text-white",
    ring: "ring-violet-400/30",
    icon: (
      <span className="grid size-5 place-items-center rounded-md bg-white/20 font-black text-white">
        ✉
      </span>
    ),
  },
};

function buildLink(surveyId: number, channel: Channel) {
  return `https://demoscopio.app/p/${surveyId}?utm_source=${channel}&utm_medium=link&utm_campaign=s${surveyId}&track=${channelMeta[channel].tag}`;
}

function FakeQR({ seed }: { seed: number }) {
  // deterministic pseudo-random 21x21 grid
  const N = 21;
  const cells: boolean[] = [];
  let x = (seed * 9301 + 49297) % 233280;
  for (let i = 0; i < N * N; i++) {
    x = (x * 9301 + 49297) % 233280;
    cells.push(x / 233280 > 0.5);
  }
  const isFinder = (r: number, c: number) => {
    const inSquare = (r0: number, c0: number) =>
      r >= r0 && r < r0 + 7 && c >= c0 && c < c0 + 7;
    return inSquare(0, 0) || inSquare(0, N - 7) || inSquare(N - 7, 0);
  };
  return (
    <div
      className="grid overflow-hidden rounded-lg bg-white p-2 shadow-inner"
      style={{ gridTemplateColumns: `repeat(${N}, 1fr)`, gap: 1 }}
    >
      {cells.map((on, i) => {
        const r = Math.floor(i / N);
        const c = i % N;
        const finder = isFinder(r, c);
        let cls = "bg-white";
        if (finder) {
          const local = (rr: number, cc: number, base: { r: number; c: number }) => {
            const lr = rr - base.r;
            const lc = cc - base.c;
            if (lr === 0 || lr === 6 || lc === 0 || lc === 6) return true;
            if (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4) return true;
            return false;
          };
          const base =
            r < 7 && c < 7
              ? { r: 0, c: 0 }
              : r < 7
                ? { r: 0, c: N - 7 }
                : { r: N - 7, c: 0 };
          cls = local(r, c, base) ? "bg-slate-900" : "bg-white";
        } else {
          cls = on ? "bg-slate-900" : "bg-white";
        }
        return <span key={i} className={`aspect-square ${cls}`} />;
      })}
    </div>
  );
}

function DistributionPanel({ survey, onClose }: { survey: Survey; onClose: () => void }) {
  const [copied, setCopied] = useState<Channel | null>(null);
  const [emails, setEmails] = useState("");
  const [sent, setSent] = useState(false);

  const copy = async (ch: Channel) => {
    try {
      await navigator.clipboard.writeText(buildLink(survey.id, ch));
    } catch {
      /* noop */
    }
    setCopied(ch);
    setTimeout(() => setCopied(null), 1400);
  };

  const emailCount = emails
    .split(/[\s,;\n]+/)
    .map((e) => e.trim())
    .filter((e) => /.+@.+\..+/.test(e)).length;

  const sendEmails = () => {
    if (emailCount === 0) return;
    setSent(true);
    setTimeout(() => setSent(false), 2200);
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-bg">
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-surface/90 px-5 py-4 backdrop-blur-md">
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-600 hover:bg-slate-100"
        >
          ← Fechar
        </button>
        <div className="text-center">
          <p className="text-[10px] font-bold uppercase tracking-widest text-primary">
            Central de Distribuição
          </p>
          <p className="font-display text-sm font-extrabold text-accent">{survey.title}</p>
        </div>
        <div className="w-[58px]" />
      </header>

      <main className="flex-1 space-y-5 overflow-y-auto px-5 py-5 pb-24">
        {/* Quick links */}
        <section>
          <SectionTitle>Links Rápidos</SectionTitle>
          <p className="mb-3 text-[11px] text-slate-500">
            Cada link gera tags UTM próprias para rastreamento por canal.
          </p>
          <div className="space-y-2">
            {(Object.keys(channelMeta) as Channel[]).map((ch) => {
              const meta = channelMeta[ch];
              const link = buildLink(survey.id, ch);
              const wasCopied = copied === ch;
              return (
                <div
                  key={ch}
                  className={`flex items-center gap-3 rounded-2xl border border-slate-200 bg-surface p-3 ring-1 ${meta.ring}`}
                >
                  <div className={`grid size-10 place-items-center rounded-xl ${meta.brand}`}>
                    {meta.icon}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-bold uppercase tracking-wide text-accent">
                      {meta.label}
                    </p>
                    <p className="truncate font-mono text-[10px] text-slate-500">{link}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => copy(ch)}
                    className={`rounded-lg px-3 py-2 text-[10px] font-bold uppercase tracking-wider transition-colors ${
                      wasCopied
                        ? "bg-success/15 text-success"
                        : "bg-primary/10 text-primary hover:bg-primary/20"
                    }`}
                  >
                    {wasCopied ? "Copiado ✓" : "Copiar"}
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* QR Code */}
        <section>
          <SectionTitle>Gerador de QR Code</SectionTitle>
          <div className="rounded-2xl border border-slate-200 bg-surface p-4 shadow-sm">
            <div className="mx-auto w-52">
              <FakeQR seed={survey.id * 137 + 11} />
            </div>
            <p className="mt-3 text-center text-[11px] text-slate-500">
              Aponte a câmera para responder a pesquisa {survey.id}.
            </p>
            <button
              type="button"
              className="mt-3 w-full rounded-xl bg-accent px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-bg hover:opacity-90"
            >
              ⬇ Baixar para Impressão (PNG)
            </button>
          </div>
        </section>

        {/* Email blaster */}
        <section>
          <SectionTitle>Disparador de E-mail</SectionTitle>
          <div className="rounded-2xl border border-slate-200 bg-surface p-4 shadow-sm">
            <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Lista de e-mails (separados por vírgula, espaço ou linha)
            </label>
            <textarea
              value={emails}
              onChange={(e) => setEmails(e.target.value)}
              rows={4}
              placeholder="ana@exemplo.com, bruno@exemplo.com&#10;carla@exemplo.com"
              className="mt-1 w-full resize-none rounded-lg border border-slate-200 bg-bg px-3 py-2 font-mono text-xs text-slate-700 placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
            <div className="mt-2 flex items-center justify-between text-[10px] text-slate-500">
              <span>
                <span className="font-bold text-accent">{emailCount}</span> e-mail(s) válidos
                detectados
              </span>
              <span className="rounded bg-slate-100 px-2 py-0.5 font-mono">utm_source=email</span>
            </div>
            <button
              type="button"
              onClick={sendEmails}
              disabled={emailCount === 0}
              className={`mt-3 w-full rounded-xl px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider transition-colors ${
                sent
                  ? "bg-success text-white"
                  : "bg-primary text-primary-foreground hover:bg-primary/90 disabled:bg-slate-200 disabled:text-slate-400"
              }`}
            >
              {sent ? `✓ ${emailCount} convites enviados` : "Enviar Links Únicos"}
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="mb-2 font-display text-sm font-bold uppercase tracking-tight text-accent">
      {children}
    </h3>
  );
}
