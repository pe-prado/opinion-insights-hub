import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { TopTabs } from "@/components/top-tabs";
import {
  enqueueSubmission,
  flushOutbox,
  subscribeOutbox,
  type OutboxItem,
} from "@/lib/offline-outbox";

export const Route = createFileRoute("/coleta")({
  head: () => ({
    meta: [
      { title: "Portal de Coleta — Demoscópio" },
      {
        name: "description",
        content:
          "Interface mobile-first PWA para coleta de respostas em campo, com modo entrevistador e wizard de uma pergunta por tela.",
      },
    ],
  }),
  component: ColetaPage,
});

type QType = "single" | "multi" | "text" | "nps" | "scale" | "matrix" | "yesno";

type Question = {
  id: string;
  type: QType;
  title: string;
  hint?: string;
  options?: string[];
  matrixRows?: string[];
  matrixCols?: string[];
};

const screenerQuestions: Question[] = [
  {
    id: "s1",
    type: "single",
    title: "Qual sua faixa etária?",
    hint: "Selecione a faixa que melhor te representa.",
    options: ["16–24 anos", "25–34 anos", "35–59 anos", "60 anos ou mais"],
  },
  {
    id: "s2",
    type: "single",
    title: "Com qual raça / cor você se identifica?",
    hint: "Autodeclaração — categorias IBGE.",
    options: ["Branca", "Preta", "Parda", "Amarela", "Indígena", "Prefiro não responder"],
  },
  {
    id: "s3",
    type: "single",
    title: "Com qual gênero você se identifica?",
    options: ["Feminino", "Masculino", "Não-binário", "Prefiro não responder"],
  },
  {
    id: "s4",
    type: "single",
    title: "Qual sua religião ou crença?",
    options: [
      "Católica",
      "Evangélica",
      "Espírita",
      "Religião de matriz africana",
      "Outra",
      "Sem religião",
    ],
  },
];

const survey = {
  title: "Pesquisa de Satisfação — Transporte Público",
  screener: screenerQuestions,
  questions: [
    {
      id: "q1",
      type: "single",
      title: "Com que frequência você utiliza o transporte público?",
      hint: "Selecione apenas uma opção.",
      options: [
        "Todos os dias",
        "De 3 a 5 vezes por semana",
        "1 ou 2 vezes por semana",
        "Raramente ou nunca",
      ],
    },
    {
      id: "q2",
      type: "multi",
      title: "Quais modais você costuma utilizar?",
      hint: "Marque todas as opções que se aplicam.",
      options: ["Ônibus", "Metrô", "Trem", "BRT", "VLT", "Aplicativo de transporte"],
    },
    {
      id: "q3",
      type: "yesno",
      title: "Você se sente seguro(a) ao utilizar o transporte público à noite?",
    },
    {
      id: "q4",
      type: "scale",
      title: "Como você avalia a limpeza dos veículos?",
      hint: "Toque nas estrelas para avaliar de 1 a 5.",
    },
    {
      id: "q5",
      type: "nps",
      title: "De 0 a 10, o quanto você recomendaria o serviço a um amigo?",
      hint: "0 = jamais recomendaria, 10 = recomendaria com certeza.",
    },
    {
      id: "q6",
      type: "matrix",
      title: "Avalie os atributos abaixo:",
      hint: "Toque em uma nota para cada linha.",
      matrixRows: ["Pontualidade", "Conforto", "Atendimento", "Tarifa"],
      matrixCols: ["Ruim", "Regular", "Bom", "Ótimo"],
    },
    {
      id: "q7",
      type: "text",
      title: "Deixe uma sugestão para melhorarmos o serviço:",
      hint: "Sua resposta é anônima.",
    },
  ] satisfies Question[],
};

// Quotas already "cheias" — used by validator to simulate overflow
const overQuotaScreener: Record<string, string[]> = {
  s1: ["60 anos ou mais"], // cota 60+ estourada
};

type Answers = Record<string, unknown>;

function formatTimer(seconds: number) {
  const m = Math.floor(seconds / 60).toString().padStart(2, "0");
  const s = (seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

function ColetaPage() {
  const [isPublic] = useState(() => {
    if (typeof window === "undefined") return false;
    const s = new URLSearchParams(window.location.search);
    return s.get("publico") === "1" || s.get("modo") === "publico" || s.has("utm_source");
  });
  const [interviewerId] = useState(() => `PSQ-${Math.floor(Math.random() * 9000) + 1000}`);
  const [phase, setPhase] = useState<"screener" | "qualifying" | "main" | "disqualified">(
    "screener",
  );
  const [disqualifyReason, setDisqualifyReason] = useState<string | null>(null);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [seconds, setSeconds] = useState(0);
  const [done, setDone] = useState(false);
  const [sessionId, setSessionId] = useState(1);
  const [lastSubmission, setLastSubmission] = useState<OutboxItem | null>(null);
  const [signature, setSignature] = useState<string | null>(null);
  const [photo, setPhoto] = useState<string | null>(null);

  const [online, setOnline] = useState(
    typeof navigator === "undefined" ? true : navigator.onLine,
  );
  const [pending, setPending] = useState<OutboxItem[]>([]);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);

  useEffect(() => subscribeOutbox(setPending), []);

  useEffect(() => {
    if (online && pending.length > 0 && !syncing) {
      setSyncing(true);
      void flushOutbox().finally(() => setSyncing(false));
    }
  }, [online, pending.length, syncing]);

  const triggerSync = async () => {
    if (syncing) return;
    setSyncing(true);
    await flushOutbox();
    setSyncing(false);
  };

  const isScreener = phase === "screener";
  const activeList = isScreener ? survey.screener : survey.questions;
  const total = activeList.length;
  const totalSteps = isScreener || isPublic ? total : total + 1; // evidence only in main + field
  const isEvidenceStep = phase === "main" && !isPublic && step === total;
  const q = activeList[step];

  useEffect(() => {
    if (done || phase === "qualifying" || phase === "disqualified") return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [done, sessionId, phase]);

  const resetInterview = () => {
    setPhase("screener");
    setDisqualifyReason(null);
    setStep(0);
    setAnswers({});
    setSeconds(0);
    setDone(false);
    setLastSubmission(null);
    setSignature(null);
    setPhoto(null);
    setSessionId((s) => s + 1);
  };

  const canAdvance = useMemo(() => {
    if (isEvidenceStep) return !!signature;
    if (!q) return false;
    const v = answers[q.id];
    if (q.type === "multi") return Array.isArray(v) && v.length > 0;
    if (q.type === "matrix") {
      const m = (v as Record<string, string> | undefined) ?? {};
      return q.matrixRows!.every((r) => m[r]);
    }
    if (q.type === "text") return typeof v === "string" && v.trim().length > 0;
    return v !== undefined && v !== null && v !== "";
  }, [answers, q, isEvidenceStep, signature]);

  const setAnswer = (val: unknown) => setAnswers((a) => ({ ...a, [q.id]: val }));

  const submit = () => {
    const item = enqueueSubmission({
      surveyTitle: survey.title,
      interviewerId,
      elapsedSeconds: seconds,
      answers: { ...answers, __signature: signature, __photo: photo },
    });
    setLastSubmission(item);
    setDone(true);
    if (navigator.onLine) {
      setSyncing(true);
      void flushOutbox().finally(() => setSyncing(false));
    }
  };

  const runScreenerValidator = () => {
    // Simulated quota validator: if any screener answer matches an overflowed quota, disqualify.
    for (const [qid, overflowedValues] of Object.entries(overQuotaScreener)) {
      const v = answers[qid];
      if (typeof v === "string" && overflowedValues.includes(v)) {
        setDisqualifyReason(`Cota estourada para "${v}". Já atingimos o limite para esse perfil.`);
        setPhase("disqualified");
        return;
      }
    }
    setPhase("qualifying");
    // Nice transition then move to main
    setTimeout(() => {
      setPhase("main");
      setStep(0);
    }, 1800);
  };

  const next = () => {
    if (!canAdvance) return;
    if (isScreener) {
      if (step + 1 >= total) {
        runScreenerValidator();
      } else {
        setStep((s) => s + 1);
      }
      return;
    }
    if (step + 1 >= totalSteps) submit();
    else setStep((s) => s + 1);
  };
  const prev = () => setStep((s) => Math.max(0, s - 1));

  return (
    <div
      className={`min-h-screen px-3 py-4 sm:px-6 sm:py-6 ${
        isPublic ? "bg-gradient-to-b from-emerald-50 via-white to-white" : "bg-slate-950"
      }`}
    >
      <div className="mx-auto w-full max-w-md">
        {/* Tabs only visible in field / prototype mode */}
        {!isPublic && (
          <div className="mb-4">
            <TopTabs />
          </div>
        )}

        {/* Connectivity / sync banner — hidden in public mode */}
        {!isPublic && (
          <div
            className={`mb-3 flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-[11px] font-semibold ${
              online
                ? pending.length > 0
                  ? "border-sky-400/40 bg-sky-400/10 text-sky-100"
                  : "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
                : "border-amber-400/40 bg-amber-400/10 text-amber-200"
            }`}
          >
            <span className="flex items-center gap-2">
              <span
                className={`size-2 rounded-full ${
                  online
                    ? pending.length > 0
                      ? "bg-sky-400 animate-pulse"
                      : "bg-emerald-400"
                    : "bg-amber-400 animate-pulse"
                }`}
              />
              {online
                ? pending.length > 0
                  ? "Online · Sincronizando…"
                  : "Online · Sincronizado"
                : "Offline · Salvando no dispositivo"}
            </span>
            <span className="flex items-center gap-2 text-white/80">
              <span className="rounded-full bg-white/10 px-2 py-0.5 font-mono text-[10px]">
                {pending.length} na fila
              </span>
              <button
                type="button"
                onClick={triggerSync}
                disabled={!online || syncing || pending.length === 0}
                className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] uppercase tracking-wider transition-colors hover:bg-white/20 disabled:opacity-40"
              >
                {syncing ? "Enviando…" : "Sincronizar"}
              </button>
            </span>
          </div>
        )}

        {/* Phone frame (clean card in public mode) */}
        <div
          className={`overflow-hidden bg-white shadow-2xl ${
            isPublic
              ? "rounded-3xl border border-emerald-100 shadow-emerald-900/5"
              : "rounded-[2.25rem] border border-slate-800"
          }`}
        >
          {/* Status bar — only in field mode (interviewer device chrome) */}
          {!isPublic && (
            <div className="flex items-center justify-between bg-slate-900 px-5 py-2 text-[10px] font-semibold text-white/80">
              <span>{new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</span>
              <span className="flex items-center gap-1">
                <span>{online ? "●●●" : "○○○"}</span>
                <span>{online ? "4G" : "Offline"}</span>
                <span>87%</span>
              </span>
            </div>
          )}

          {done ? (
            <ThankYou
              onRestart={resetInterview}
              interviewerId={interviewerId}
              elapsed={seconds}
              submission={lastSubmission}
              online={online}
              pendingCount={pending.length}
              syncing={syncing}
              onSync={triggerSync}
              isPublic={isPublic}
            />
          ) : phase === "qualifying" ? (
            <QualifyingTransition />
          ) : phase === "disqualified" ? (
            <DisqualifiedScreen
              reason={disqualifyReason ?? "Não elegível para esta pesquisa."}
              onRestart={resetInterview}
              isPublic={isPublic}
            />
          ) : (
            <>
              {/* Header */}
              <header
                className={`px-5 pb-5 pt-4 text-white ${
                  isScreener
                    ? "bg-gradient-to-br from-amber-500 to-orange-600"
                    : "bg-gradient-to-br from-emerald-600 to-teal-700"
                }`}
              >
                <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-white/70">
                  <span className="flex items-center gap-1.5">
                    <span className="grid size-5 place-items-center rounded-md bg-white/20 font-black">
                      D
                    </span>
                    Demoscópio
                  </span>
                  {!isPublic && <span>ID {interviewerId}</span>}
                </div>

                {!isPublic && (
                  <button
                    type="button"
                    onClick={resetInterview}
                    className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-white backdrop-blur transition-colors hover:bg-white/20"
                  >
                    <span className="text-sm leading-none">↻</span> Iniciar nova entrevista
                  </button>
                )}

                <div className="mt-3 flex items-center gap-2">
                  <span className="rounded-full bg-white/20 px-2 py-0.5 text-[9px] font-black uppercase tracking-widest">
                    {isScreener ? "Q1 · Qualificação" : "Q2 · Principal"}
                  </span>
                </div>
                <h1 className="mt-2 text-base font-black leading-snug">{survey.title}</h1>

                <div className="mt-4 flex items-center justify-between text-[11px] font-semibold text-white/90">
                  <span>
                    {isEvidenceStep
                      ? `Evidências · etapa ${step + 1} de ${totalSteps}`
                      : `Pergunta ${step + 1} de ${total}`}
                  </span>
                  {!isPublic && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-black/20 px-2 py-0.5 font-mono text-[11px]">
                      <span className="text-white/70">⏱</span> {formatTimer(seconds)}
                    </span>
                  )}
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/20">
                  <div
                    className="h-full rounded-full bg-white transition-all duration-300"
                    style={{ width: `${((step + 1) / totalSteps) * 100}%` }}
                  />
                </div>
              </header>

              {/* Question / Evidence */}
              <main className="px-5 pb-32 pt-5">
                {isEvidenceStep ? (
                  <EvidenceStep
                    signature={signature}
                    setSignature={setSignature}
                    photo={photo}
                    setPhoto={setPhoto}
                  />
                ) : (
                  <>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-700">
                      {labelForType(q.type)}
                    </p>
                    <h2 className="mt-1 text-lg font-black leading-snug text-slate-900">{q.title}</h2>
                    {q.hint && <p className="mt-1 text-xs text-slate-500">{q.hint}</p>}
                    <div className="mt-5">
                      <QuestionRenderer q={q} value={answers[q.id]} onChange={setAnswer} />
                    </div>
                  </>
                )}
              </main>

              {/* Footer actions */}
              <div className="sticky bottom-0 left-0 right-0 border-t border-slate-100 bg-white/95 px-5 py-3 backdrop-blur">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={prev}
                    disabled={step === 0}
                    className="rounded-2xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-600 transition-colors disabled:opacity-40"
                  >
                    Voltar
                  </button>
                  <button
                    type="button"
                    onClick={next}
                    disabled={!canAdvance}
                    className={`flex-1 rounded-2xl px-4 py-3 text-sm font-black uppercase tracking-wide text-white shadow-lg transition-all disabled:bg-slate-300 disabled:shadow-none ${
                      isScreener
                        ? "bg-amber-500 shadow-amber-500/30 hover:bg-amber-600"
                        : "bg-emerald-600 shadow-emerald-600/30 hover:bg-emerald-700"
                    }`}
                  >
                    {isScreener
                      ? step + 1 === total
                        ? "Validar qualificação →"
                        : "Avançar →"
                      : step + 1 === totalSteps
                        ? "Enviar respostas"
                        : isEvidenceStep
                          ? "Avançar →"
                          : step + 1 === total
                            ? "Evidências →"
                            : "Avançar →"}
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        <p
          className={`mt-3 text-center text-[10px] uppercase tracking-widest ${
            isPublic ? "text-emerald-700/70" : "text-slate-500"
          }`}
        >
          {isPublic
            ? "Suas respostas são anônimas · Demoscópio"
            : "PWA · funciona offline · sincroniza ao reconectar"}
        </p>
      </div>
    </div>
  );
}

function labelForType(t: QType): string {
  switch (t) {
    case "single": return "Escolha única";
    case "multi": return "Múltipla escolha";
    case "text": return "Texto livre";
    case "nps": return "NPS";
    case "scale": return "Escala · estrelas";
    case "matrix": return "Matriz";
    case "yesno": return "Sim / Não";
  }
}

function QuestionRenderer({
  q,
  value,
  onChange,
}: {
  q: Question;
  value: unknown;
  onChange: (v: unknown) => void;
}) {
  if (q.type === "single") {
    return (
      <div className="space-y-2">
        {q.options!.map((opt) => {
          const active = value === opt;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => onChange(opt)}
              className={`flex w-full items-center gap-3 rounded-2xl border-2 px-4 py-4 text-left text-sm font-semibold transition-all ${
                active
                  ? "border-emerald-600 bg-emerald-50 text-emerald-900 shadow-sm"
                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
              }`}
            >
              <span
                className={`grid size-6 shrink-0 place-items-center rounded-full border-2 ${
                  active ? "border-emerald-600 bg-emerald-600 text-white" : "border-slate-300"
                }`}
              >
                {active && <span className="size-2 rounded-full bg-white" />}
              </span>
              <span>{opt}</span>
            </button>
          );
        })}
      </div>
    );
  }

  if (q.type === "multi") {
    const arr = (value as string[] | undefined) ?? [];
    const toggle = (opt: string) =>
      onChange(arr.includes(opt) ? arr.filter((x) => x !== opt) : [...arr, opt]);
    return (
      <div className="space-y-2">
        {q.options!.map((opt) => {
          const active = arr.includes(opt);
          return (
            <button
              key={opt}
              type="button"
              onClick={() => toggle(opt)}
              className={`flex w-full items-center gap-3 rounded-2xl border-2 px-4 py-4 text-left text-sm font-semibold transition-all ${
                active
                  ? "border-emerald-600 bg-emerald-50 text-emerald-900"
                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
              }`}
            >
              <span
                className={`grid size-6 shrink-0 place-items-center rounded-md border-2 ${
                  active ? "border-emerald-600 bg-emerald-600 text-white" : "border-slate-300"
                }`}
              >
                {active && <span className="text-xs font-black">✓</span>}
              </span>
              <span>{opt}</span>
            </button>
          );
        })}
      </div>
    );
  }

  if (q.type === "yesno") {
    return (
      <div className="grid grid-cols-2 gap-3">
        {["Sim", "Não"].map((opt) => {
          const active = value === opt;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => onChange(opt)}
              className={`rounded-2xl border-2 px-4 py-6 text-base font-black transition-all ${
                active
                  ? opt === "Sim"
                    ? "border-emerald-600 bg-emerald-600 text-white shadow-lg shadow-emerald-600/30"
                    : "border-rose-600 bg-rose-600 text-white shadow-lg shadow-rose-600/30"
                  : "border-slate-200 bg-white text-slate-700"
              }`}
            >
              {opt}
            </button>
          );
        })}
      </div>
    );
  }

  if (q.type === "text") {
    const v = (value as string | undefined) ?? "";
    return (
      <div className="space-y-3">
        <textarea
          value={v}
          onChange={(e) => onChange(e.target.value)}
          rows={4}
          placeholder="Digite aqui sua resposta…"
          className="w-full rounded-2xl border-2 border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition-colors focus:border-emerald-600"
        />
        {/* Virtual keyboard */}
        <div className="space-y-1 rounded-2xl bg-slate-100 p-2">
          {[
            ["Q","W","E","R","T","Y","U","I","O","P"],
            ["A","S","D","F","G","H","J","K","L"],
            ["Z","X","C","V","B","N","M"],
          ].map((row, i) => (
            <div key={i} className="flex justify-center gap-1">
              {row.map((k) => (
                <span
                  key={k}
                  className="grid h-7 min-w-[8%] flex-1 place-items-center rounded-md bg-white text-[11px] font-semibold text-slate-700 shadow-sm"
                >
                  {k}
                </span>
              ))}
            </div>
          ))}
          <div className="flex justify-center gap-1">
            <span className="grid h-7 flex-1 place-items-center rounded-md bg-white text-[10px] font-semibold text-slate-500">
              espaço
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (q.type === "nps") {
    return (
      <div>
        <div className="grid grid-cols-11 gap-1">
          {Array.from({ length: 11 }).map((_, i) => {
            const active = value === i;
            const tone =
              i <= 6
                ? "bg-rose-500"
                : i <= 8
                  ? "bg-amber-500"
                  : "bg-emerald-600";
            return (
              <button
                key={i}
                type="button"
                onClick={() => onChange(i)}
                className={`aspect-square rounded-lg text-sm font-black transition-all ${
                  active
                    ? `${tone} text-white shadow-lg scale-110`
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {i}
              </button>
            );
          })}
        </div>
        <div className="mt-3 flex justify-between text-[10px] font-semibold uppercase tracking-wider text-slate-500">
          <span>Detrator</span>
          <span>Neutro</span>
          <span>Promotor</span>
        </div>
      </div>
    );
  }

  if (q.type === "scale") {
    const v = (value as number | undefined) ?? 0;
    return (
      <div className="flex items-center justify-center gap-2 py-4">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            className={`text-5xl leading-none transition-all ${
              v >= n ? "text-amber-400 scale-110" : "text-slate-200"
            }`}
            aria-label={`${n} estrelas`}
          >
            ★
          </button>
        ))}
      </div>
    );
  }

  if (q.type === "matrix") {
    const m = (value as Record<string, string> | undefined) ?? {};
    return (
      <div className="space-y-3">
        {q.matrixRows!.map((row) => (
          <div key={row} className="rounded-2xl border-2 border-slate-200 bg-white p-3">
            <p className="mb-2 text-sm font-bold text-slate-800">{row}</p>
            <div className="grid grid-cols-4 gap-1">
              {q.matrixCols!.map((col) => {
                const active = m[row] === col;
                return (
                  <button
                    key={col}
                    type="button"
                    onClick={() => onChange({ ...m, [row]: col })}
                    className={`rounded-lg px-2 py-2 text-[11px] font-bold transition-all ${
                      active
                        ? "bg-emerald-600 text-white shadow"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {col}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    );
  }

  return null;
}

function ThankYou({
  onRestart,
  interviewerId,
  elapsed,
  submission,
  online,
  pendingCount,
  syncing,
  onSync,
  isPublic = false,
}: {
  onRestart: () => void;
  interviewerId: string;
  elapsed: number;
  submission: OutboxItem | null;
  online: boolean;
  pendingCount: number;
  syncing: boolean;
  onSync: () => void | Promise<void>;
  isPublic?: boolean;
}) {
  // The submission is "sent" once it leaves the outbox.
  const isQueued = submission ? pendingCount > 0 : false;
  const status = !submission
    ? "sent"
    : isQueued
      ? online
        ? "sending"
        : "queued"
      : "sent";

  const ring =
    status === "sent"
      ? "bg-emerald-100 text-emerald-600"
      : status === "sending"
        ? "bg-sky-100 text-sky-600"
        : "bg-amber-100 text-amber-600";

  const heading =
    status === "sent"
      ? "Obrigado por sua participação!"
      : status === "sending"
        ? "Enviando suas respostas…"
        : "Salvo no dispositivo!";

  const message =
    status === "sent"
      ? "Suas respostas foram enviadas com sucesso. Sua contribuição é muito importante para a qualidade dos nossos estudos."
      : status === "sending"
        ? "Estamos sincronizando seus dados com o servidor. Pode fechar a tela quando quiser — o envio continua."
        : "Você está sem internet. Suas respostas estão guardadas em segurança e serão enviadas automaticamente assim que a conexão voltar.";

  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      <div className={`grid size-24 place-items-center rounded-full ${ring}`}>
        <span className="text-5xl">
          {status === "sent" ? "✓" : status === "sending" ? "⇅" : "⏱"}
        </span>
      </div>
      <h2 className="mt-6 text-2xl font-black text-slate-900">{heading}</h2>
      <p className="mt-3 text-sm text-slate-600">{message}</p>

      <div className="mt-6 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-left">
        <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-500">
          <span>Protocolo</span>
          <span className="font-mono">
            #{submission ? submission.id.slice(-6).toUpperCase() : "—"}
          </span>
        </div>
        <div className="mt-2 flex items-center justify-between text-xs font-semibold text-slate-700">
          <span>Pesquisador</span>
          <span className="font-mono">{interviewerId}</span>
        </div>
        <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
          <span>Tempo de aplicação</span>
          <span className="font-mono">{formatTimer(elapsed)}</span>
        </div>
        <div className="mt-2 flex items-center justify-between border-t border-slate-200 pt-2 text-xs font-semibold">
          <span className="text-slate-700">Status do envio</span>
          <span
            className={
              status === "sent"
                ? "text-emerald-600"
                : status === "sending"
                  ? "text-sky-600"
                  : "text-amber-600"
            }
          >
            {status === "sent"
              ? "Confirmado pelo servidor"
              : status === "sending"
                ? "Sincronizando…"
                : `Na fila (${pendingCount})`}
          </span>
        </div>
      </div>

      {isQueued && (
        <button
          type="button"
          onClick={() => void onSync()}
          disabled={!online || syncing}
          className="mt-4 w-full rounded-2xl border-2 border-emerald-600 px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-emerald-700 transition-colors hover:bg-emerald-50 disabled:opacity-50"
        >
          {online ? (syncing ? "Enviando…" : "Tentar sincronizar agora") : "Aguardando conexão"}
        </button>
      )}

      {!isPublic && (
        <>
          <button
            type="button"
            onClick={onRestart}
            className="mt-4 w-full rounded-2xl bg-emerald-600 px-4 py-3 text-sm font-black uppercase tracking-wide text-white shadow-lg shadow-emerald-600/30 transition-all hover:bg-emerald-700"
          >
            Iniciar nova entrevista
          </button>
          <p className="mt-3 text-[10px] uppercase tracking-widest text-slate-400">
            Modo entrevistador ativo
          </p>
        </>
      )}
      {isPublic && (
        <p className="mt-6 text-[11px] text-slate-500">
          Você pode fechar esta janela. Obrigado pela sua participação cidadã.
        </p>
      )}
    </div>
  );
}

function EvidenceStep({
  signature,
  setSignature,
  photo,
  setPhoto,
}: {
  signature: string | null;
  setSignature: (v: string | null) => void;
  photo: string | null;
  setPhoto: (v: string | null) => void;
}) {
  // Simulated signature pad — captures pointer moves into an SVG path
  const [drawing, setDrawing] = useState(false);
  const [path, setPath] = useState<string>("");

  const start = (e: React.PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setDrawing(true);
    setPath(`M ${e.clientX - rect.left} ${e.clientY - rect.top}`);
  };
  const move = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!drawing) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setPath((p) => `${p} L ${e.clientX - rect.left} ${e.clientY - rect.top}`);
  };
  const end = () => {
    if (!drawing) return;
    setDrawing(false);
    if (path.length > 5) setSignature(path);
  };
  const clear = () => {
    setPath("");
    setSignature(null);
  };

  const fakeCapture = () => {
    // Simulated photo placeholder; gradient + timestamp
    const ts = new Date().toLocaleTimeString("pt-BR");
    setPhoto(ts);
  };

  return (
    <div className="space-y-5">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-700">
          Etapa final
        </p>
        <h2 className="mt-1 text-lg font-black leading-snug text-slate-900">
          Evidências da entrevista
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Capture a assinatura do respondente e, opcionalmente, uma foto de
          evidência.
        </p>
      </div>

      {/* Signature */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700">
            Assinatura digital do respondente
          </span>
          <button
            type="button"
            onClick={clear}
            className="text-[10px] font-bold uppercase tracking-wider text-rose-500"
          >
            Limpar
          </button>
        </div>
        <div className="relative overflow-hidden rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50">
          <svg
            viewBox="0 0 400 160"
            className="block h-40 w-full touch-none"
            onPointerDown={start}
            onPointerMove={move}
            onPointerUp={end}
            onPointerLeave={end}
          >
            {path && (
              <path
                d={path}
                fill="none"
                stroke="#0f172a"
                strokeWidth={2.2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
          </svg>
          {!path && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              ✍ Assine no quadro acima
            </div>
          )}
          <div className="pointer-events-none absolute bottom-2 left-3 right-3 border-t border-slate-300" />
        </div>
        <p className="mt-2 text-[10px] text-slate-500">
          {signature
            ? "✓ Assinatura capturada."
            : "Obrigatório para enviar a entrevista."}
        </p>
      </div>

      {/* Photo */}
      <div>
        <span className="mb-2 block text-[11px] font-bold uppercase tracking-wider text-slate-700">
          Anexar foto de evidência
        </span>
        {photo ? (
          <div className="overflow-hidden rounded-2xl border border-slate-200">
            <div className="relative h-36 bg-gradient-to-br from-emerald-200 via-sky-200 to-indigo-300">
              <div className="absolute inset-0 flex items-center justify-center text-4xl">
                📸
              </div>
              <div className="absolute bottom-2 right-2 rounded-full bg-black/60 px-2 py-0.5 font-mono text-[10px] text-white">
                {photo}
              </div>
            </div>
            <div className="flex items-center justify-between bg-slate-50 px-3 py-2 text-[11px] font-semibold">
              <span className="text-emerald-600">✓ Foto anexada</span>
              <button
                type="button"
                onClick={() => setPhoto(null)}
                className="text-rose-500 uppercase tracking-wider text-[10px]"
              >
                Remover
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={fakeCapture}
            className="flex w-full flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center transition-colors hover:border-emerald-400 hover:bg-emerald-50"
          >
            <span className="text-3xl">📷</span>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
              Tocar para capturar foto
            </span>
            <span className="text-[10px] text-slate-400">
              Câmera · Galeria · Opcional
            </span>
          </button>
        )}
      </div>

      {/* Geo capture indicator */}
      <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-[11px] font-semibold text-emerald-700">
        <span className="text-base">📍</span>
        <span>Geolocalização capturada automaticamente em segundo plano.</span>
      </div>
    </div>
  );
}

function QualifyingTransition() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 bg-gradient-to-br from-amber-50 via-white to-emerald-50 px-6 py-20 text-center">
      <div className="relative">
        <div className="absolute inset-0 animate-ping rounded-full bg-emerald-400/40" />
        <div className="relative grid size-20 place-items-center rounded-full bg-gradient-to-br from-emerald-500 to-emerald-700 text-white shadow-2xl shadow-emerald-500/40">
          <span className="text-3xl">✓</span>
        </div>
      </div>
      <div>
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-amber-600">
          Validando qualificação…
        </p>
        <h2 className="mt-2 text-xl font-black leading-tight text-slate-900">
          Perfil compatível — você foi selecionado(a)!
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Passando ao Questionário Principal em instantes.
        </p>
      </div>
      <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-emerald-700">
        <span className="inline-block size-1.5 animate-pulse rounded-full bg-emerald-500" />
        Q1 · Screener → Q2 · Principal
      </div>
    </div>
  );
}

function DisqualifiedScreen({
  reason,
  onRestart,
  isPublic,
}: {
  reason: string;
  onRestart: () => void;
  isPublic: boolean;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      <div className="grid size-20 place-items-center rounded-full bg-amber-100 text-amber-600">
        <span className="text-4xl">⛔</span>
      </div>
      <p className="mt-6 text-[10px] font-black uppercase tracking-[0.3em] text-amber-600">
        Encerrado no Screener
      </p>
      <h2 className="mt-1 text-xl font-black text-slate-900">
        Obrigado pela sua participação!
      </h2>
      <p className="mt-3 text-sm text-slate-600">
        No momento, seu perfil não se encaixa nas cotas disponíveis desta pesquisa.
      </p>
      <div className="mt-4 w-full rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-left text-[11px] font-semibold text-amber-800">
        <p className="text-[9px] font-black uppercase tracking-widest text-amber-600">
          Motivo simulado
        </p>
        <p className="mt-1 leading-snug">{reason}</p>
      </div>
      {!isPublic && (
        <button
          type="button"
          onClick={onRestart}
          className="mt-6 w-full rounded-2xl bg-slate-900 px-4 py-3 text-sm font-black uppercase tracking-wide text-white shadow-lg transition-all hover:bg-slate-800"
        >
          Iniciar nova entrevista
        </button>
      )}
    </div>
  );
}
