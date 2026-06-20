import { useState } from "react";
import { useAuth } from "@/lib/auth-context";

type Stage =
  | { kind: "login" }
  | { kind: "signup" }
  | { kind: "forgot-request" }
  | { kind: "forgot-sent"; email: string; code: string }
  | { kind: "forgot-reset"; email: string; code: string }
  | { kind: "forgot-done" };

export function LoginScreen() {
  const { login, signup } = useAuth();
  const [stage, setStage] = useState<Stage>({ kind: "login" });
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");

  // reset-password fields
  const [codeInput, setCodeInput] = useState("");
  const [newPw, setNewPw] = useState("");
  const [newPw2, setNewPw2] = useState("");
  const [resetError, setResetError] = useState<string | null>(null);

  const isAuthTab = stage.kind === "login" || stage.kind === "signup";

  const goAuthTab = (k: "login" | "signup") => {
    setStage({ kind: k });
    setResetError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (stage.kind === "login") {
      if (!email) return;
      login(email);
    } else if (stage.kind === "signup") {
      if (!name || !email || !company) return;
      signup({ name, email, company });
    } else if (stage.kind === "forgot-request") {
      if (!email) return;
      // simulate sending email with a 6-digit code
      const code = String(Math.floor(100000 + Math.random() * 900000));
      setStage({ kind: "forgot-sent", email, code });
    } else if (stage.kind === "forgot-sent") {
      if (codeInput.trim() !== stage.code) {
        setResetError("Código inválido. Verifique e tente novamente.");
        return;
      }
      setResetError(null);
      setStage({ kind: "forgot-reset", email: stage.email, code: stage.code });
    } else if (stage.kind === "forgot-reset") {
      if (newPw.length < 6) {
        setResetError("A senha deve ter ao menos 6 caracteres.");
        return;
      }
      if (newPw !== newPw2) {
        setResetError("As senhas não coincidem.");
        return;
      }
      setResetError(null);
      setNewPw("");
      setNewPw2("");
      setCodeInput("");
      setPassword("");
      setStage({ kind: "forgot-done" });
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
          {/* Tabs (only on auth screens) */}
          {isAuthTab && (
            <div className="mb-5 flex gap-1 rounded-xl border border-slate-200 bg-slate-100/70 p-1">
              {(["login", "signup"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => goAuthTab(t)}
                  className={`flex-1 rounded-lg px-3 py-2 text-[11px] font-bold uppercase tracking-wide transition-colors ${
                    stage.kind === t ? "bg-surface text-accent shadow-sm" : "text-slate-500"
                  }`}
                >
                  {t === "login" ? "Entrar" : "Criar Conta"}
                </button>
              ))}
            </div>
          )}

          {/* Done state */}
          {stage.kind === "forgot-done" ? (
            <div className="space-y-3">
              <div className="rounded-xl border border-success/30 bg-success/10 p-4 text-center">
                <p className="text-[10px] font-bold uppercase tracking-widest text-success">
                  ✓ Senha redefinida
                </p>
                <p className="mt-2 text-xs font-semibold text-accent">
                  Sua nova senha já está ativa. Entre com suas credenciais.
                </p>
              </div>
              <button
                type="button"
                onClick={() => goAuthTab("login")}
                className="w-full rounded-lg bg-accent px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-bg shadow-sm transition-opacity hover:opacity-90"
              >
                Ir para o login
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3">
              {/* Step header for reset flow */}
              {!isAuthTab && (
                <div className="mb-2">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-primary">
                    Recuperar acesso · Etapa{" "}
                    {stage.kind === "forgot-request"
                      ? "1"
                      : stage.kind === "forgot-sent"
                        ? "2"
                        : "3"}{" "}
                    de 3
                  </p>
                  <h2 className="mt-1 font-display text-base font-bold text-accent">
                    {stage.kind === "forgot-request" && "Informe seu e-mail"}
                    {stage.kind === "forgot-sent" && "Confirme o código"}
                    {stage.kind === "forgot-reset" && "Crie uma nova senha"}
                  </h2>
                </div>
              )}

              {/* Signup-only fields */}
              {stage.kind === "signup" && (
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

              {/* Email field (login, signup, forgot-request) */}
              {(stage.kind === "login" ||
                stage.kind === "signup" ||
                stage.kind === "forgot-request") && (
                <Field
                  label="E-mail"
                  value={email}
                  onChange={setEmail}
                  type="email"
                  placeholder="voce@empresa.com"
                />
              )}

              {/* Password (login/signup only) */}
              {(stage.kind === "login" || stage.kind === "signup") && (
                <Field
                  label="Senha"
                  value={password}
                  onChange={setPassword}
                  type="password"
                  placeholder="••••••••"
                />
              )}

              {/* Sent confirmation + code input */}
              {stage.kind === "forgot-sent" && (
                <>
                  <div className="rounded-xl border border-success/30 bg-success/10 p-3">
                    <p className="text-[11px] font-semibold text-success">
                      ✓ Enviamos um e-mail para{" "}
                      <span className="font-bold">{stage.email}</span> com um código de 6 dígitos.
                    </p>
                    <p className="mt-2 text-[10px] font-medium text-slate-500">
                      Simulação · seu código é{" "}
                      <span className="rounded bg-surface px-1.5 py-0.5 font-mono font-bold tracking-widest text-accent">
                        {stage.code}
                      </span>
                    </p>
                  </div>
                  <Field
                    label="Código de verificação"
                    value={codeInput}
                    onChange={(v) => setCodeInput(v.replace(/\D/g, "").slice(0, 6))}
                    placeholder="000000"
                  />
                </>
              )}

              {/* New password */}
              {stage.kind === "forgot-reset" && (
                <>
                  <Field
                    label="Nova senha"
                    value={newPw}
                    onChange={setNewPw}
                    type="password"
                    placeholder="Mínimo 6 caracteres"
                  />
                  <Field
                    label="Confirmar nova senha"
                    value={newPw2}
                    onChange={setNewPw2}
                    type="password"
                    placeholder="Repita a senha"
                  />
                </>
              )}

              {resetError && (
                <div className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2">
                  <p className="text-[11px] font-semibold text-danger">{resetError}</p>
                </div>
              )}

              {/* Forgot password link */}
              {stage.kind === "login" && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setStage({ kind: "forgot-request" })}
                    className="text-[11px] font-semibold text-primary hover:underline"
                  >
                    Esqueci minha senha
                  </button>
                </div>
              )}

              {/* Primary action */}
              <button
                type="submit"
                className="w-full rounded-lg bg-accent px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-bg shadow-sm transition-opacity hover:opacity-90"
              >
                {stage.kind === "login" && "Entrar"}
                {stage.kind === "signup" && "Criar Conta"}
                {stage.kind === "forgot-request" && "Enviar código por e-mail"}
                {stage.kind === "forgot-sent" && "Validar código"}
                {stage.kind === "forgot-reset" && "Redefinir senha"}
              </button>

              {/* Secondary action for forgot flow */}
              {!isAuthTab && (
                <button
                  type="button"
                  onClick={() => {
                    if (stage.kind === "forgot-sent") {
                      setStage({ kind: "forgot-request" });
                    } else if (stage.kind === "forgot-reset") {
                      setStage({
                        kind: "forgot-sent",
                        email: stage.email,
                        code: stage.code,
                      });
                    } else {
                      goAuthTab("login");
                    }
                    setResetError(null);
                  }}
                  className="w-full text-[11px] font-semibold text-slate-500 hover:text-accent"
                >
                  ← {stage.kind === "forgot-request" ? "Voltar ao login" : "Voltar"}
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
