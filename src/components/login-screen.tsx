import { useState } from "react";
import { useAuth } from "@/lib/auth-context";

type Tab = "login" | "signup" | "forgot";

export function LoginScreen() {
  const { login, signup } = useAuth();
  const [tab, setTab] = useState<Tab>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (tab === "login") {
      if (!email) return;
      login(email);
    } else if (tab === "signup") {
      if (!name || !email || !company) return;
      signup({ name, email, company });
    } else {
      setSent(true);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-bg px-5 py-10">
      <div className="w-full max-w-sm">
        {/* Brand */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-3 grid size-12 place-items-center rounded-2xl bg-accent font-display text-lg font-extrabold text-bg shadow-sm">
            DM
          </div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-accent">
            Demoscópio
          </h1>
          <p className="mt-1 text-xs font-medium text-slate-500">
            Plataforma de Inteligência em Pesquisa
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-surface p-5 shadow-sm">
          {/* Tabs */}
          <div className="mb-5 flex gap-1 rounded-xl border border-slate-200 bg-slate-100/70 p-1">
            {(["login", "signup"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  setTab(t);
                  setSent(false);
                }}
                className={`flex-1 rounded-lg px-3 py-2 text-[11px] font-bold uppercase tracking-wide transition-colors ${
                  tab === t ? "bg-surface text-accent shadow-sm" : "text-slate-500"
                }`}
              >
                {t === "login" ? "Entrar" : "Criar Conta"}
              </button>
            ))}
          </div>

          {tab === "forgot" && sent ? (
            <div className="rounded-xl border border-success/30 bg-success/10 p-4 text-center">
              <p className="text-xs font-semibold text-success">
                Link de recuperação enviado para {email || "seu e-mail"}.
              </p>
              <button
                type="button"
                onClick={() => {
                  setTab("login");
                  setSent(false);
                }}
                className="mt-3 text-[11px] font-bold uppercase tracking-wide text-accent underline"
              >
                Voltar ao login
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3">
              {tab === "signup" && (
                <>
                  <Field label="Nome" value={name} onChange={setName} placeholder="João da Silva" />
                  <Field
                    label="Empresa"
                    value={company}
                    onChange={setCompany}
                    placeholder="Instituto Demoscópico"
                  />
                </>
              )}
              <Field
                label="E-mail"
                value={email}
                onChange={setEmail}
                type="email"
                placeholder="voce@empresa.com"
              />
              {tab !== "forgot" && (
                <Field
                  label="Senha"
                  value={password}
                  onChange={setPassword}
                  type="password"
                  placeholder="••••••••"
                />
              )}

              {tab === "login" && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setTab("forgot")}
                    className="text-[11px] font-semibold text-primary hover:underline"
                  >
                    Esqueci minha senha
                  </button>
                </div>
              )}

              <button
                type="submit"
                className="w-full rounded-lg bg-accent px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-bg shadow-sm transition-opacity hover:opacity-90"
              >
                {tab === "login"
                  ? "Entrar"
                  : tab === "signup"
                    ? "Criar Conta"
                    : "Enviar link de recuperação"}
              </button>

              {tab === "forgot" && (
                <button
                  type="button"
                  onClick={() => setTab("login")}
                  className="w-full text-[11px] font-semibold text-slate-500 hover:text-accent"
                >
                  ← Voltar ao login
                </button>
              )}
            </form>
          )}
        </div>

        <p className="mt-6 text-center text-[10px] font-medium text-slate-400">
          Ambiente seguro · Criptografia ponta-a-ponta · Conformidade LGPD
        </p>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-[10px] font-bold uppercase tracking-widest text-slate-500">
        {label}
      </span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-lg border border-slate-200 bg-bg px-3 py-2 text-sm text-accent shadow-sm outline-none transition-colors focus:border-primary focus:ring-1 focus:ring-primary"
      />
    </label>
  );
}
