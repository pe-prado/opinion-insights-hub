import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { TopTabs } from "@/components/top-tabs";
import { ALL_ROLES, useAuth, type Role } from "@/lib/auth-context";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Painel do Administrador — Demoscópio" },
      { name: "description", content: "Gestão de usuários, cargos e perfil." },
    ],
  }),
  component: AdminPage,
});

type ManagedUser = {
  id: string;
  name: string;
  email: string;
  company: string;
  createdAt: string;
  role: Role;
};

const seedUsers: ManagedUser[] = [
  { id: "u1", name: "Ana Costa", email: "ana.costa@instituto.com", company: "Instituto Demoscópico", createdAt: "12/03/2026", role: "Gerente de Campo" },
  { id: "u2", name: "Bruno Lima", email: "bruno@datalab.io", company: "DataLab Pesquisa", createdAt: "04/04/2026", role: "Analista" },
  { id: "u3", name: "Carla Mendes", email: "carla@acme.com", company: "Acme Corporation", createdAt: "21/04/2026", role: "Cliente" },
  { id: "u4", name: "Diego Rocha", email: "diego@demos.app", company: "Demoscópio", createdAt: "30/04/2026", role: "Criador" },
  { id: "u5", name: "Elisa Tavares", email: "elisa@demos.app", company: "Demoscópio", createdAt: "11/05/2026", role: "Administrador" },
  { id: "u6", name: "Felipe Prado", email: "felipe.prado@instituto.com", company: "Instituto Demoscópico", createdAt: "22/05/2026", role: "Gerente de Campo" },
];

type AdminTab = "users" | "profile" | "api";

function AdminPage() {
  const { user, simulatedRole, updateProfile } = useAuth();
  const [users, setUsers] = useState<ManagedUser[]>(seedUsers);
  const [tab, setTab] = useState<AdminTab>("users");

  if (simulatedRole !== "Administrador") {
    return (
      <div className="flex min-h-screen flex-col bg-bg text-slate-900">
        <Header />
        <main className="flex-1 px-5 py-10">
          <div className="rounded-2xl border border-warning/30 bg-warning/10 p-5 text-center">
            <p className="text-[10px] font-bold uppercase tracking-widest text-warning">
              Acesso restrito
            </p>
            <p className="mt-2 text-sm font-semibold text-accent">
              Apenas administradores podem acessar este painel.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Troque o seletor "Simular como" para Administrador.
            </p>
          </div>
        </main>
      </div>
    );
  }

  const changeRole = (id: string, role: Role) =>
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, role } : u)));

  const tabs: { id: AdminTab; label: string }[] = [
    { id: "users", label: "Usuários" },
    { id: "api", label: "Integrações & API" },
    { id: "profile", label: "Meu perfil" },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-bg text-slate-900">
      <Header />

      <main className="flex-1 space-y-6 px-5 py-6 pb-20">
        <nav className="flex gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-surface p-1 shadow-sm sm:overflow-visible">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`shrink-0 rounded-lg px-3 py-2 text-[11px] font-bold uppercase tracking-wider transition-colors sm:flex-1 ${
                tab === t.id
                  ? "bg-accent text-bg shadow"
                  : "text-slate-500 hover:bg-slate-100"
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>

        {tab === "users" && (
          <section>
            <SectionHeader title="Gerenciamento de Usuários" trailing={`${users.length} contas`} />
            <div className="overflow-hidden rounded-2xl border border-slate-100 bg-surface shadow-sm">
              <div className="grid grid-cols-12 gap-2 border-b border-slate-100 bg-slate-50 px-4 py-3 text-[9px] font-bold uppercase tracking-widest text-slate-400">
                <div className="col-span-4">Usuário</div>
                <div className="col-span-3">Empresa</div>
                <div className="col-span-2">Cadastro</div>
                <div className="col-span-3">Cargo</div>
              </div>
              {users.map((u, i) => (
                <div
                  key={u.id}
                  className={`grid grid-cols-12 items-center gap-2 px-4 py-3 ${
                    i < users.length - 1 ? "border-b border-slate-50" : ""
                  }`}
                >
                  <div className="col-span-4 min-w-0">
                    <p className="truncate text-xs font-semibold text-accent">{u.name}</p>
                    <p className="truncate text-[10px] text-slate-400">{u.email}</p>
                  </div>
                  <div className="col-span-3 truncate text-[11px] text-slate-600">{u.company}</div>
                  <div className="col-span-2 text-[11px] tabular-nums text-slate-500">{u.createdAt}</div>
                  <div className="col-span-3">
                    <select
                      value={u.role}
                      onChange={(e) => changeRole(u.id, e.target.value as Role)}
                      className="w-full rounded-md border border-slate-200 bg-bg px-2 py-1.5 text-[11px] font-semibold text-accent shadow-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                    >
                      {ALL_ROLES.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {tab === "api" && <ApiIntegrationsTab />}

        {tab === "profile" && (
          <section>
            <SectionHeader title="Meu Perfil" />
            <ProfileCard user={user} onUpdate={updateProfile} />
          </section>
        )}
      </main>
    </div>
  );
}

function ApiIntegrationsTab() {
  const [token, setToken] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const generate = () => {
    const t =
      "dms_live_" +
      Array.from({ length: 32 })
        .map(() => "abcdef0123456789"[Math.floor(Math.random() * 16)])
        .join("");
    setToken(t);
    setCopied(false);
  };

  const copy = async () => {
    if (!token) return;
    try {
      await navigator.clipboard.writeText(token);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="space-y-5">
      <SectionHeader title="Integrações & API" trailing="REST · v1" />

      <div className="rounded-2xl border border-slate-100 bg-surface p-5 shadow-sm">
        <div className="flex items-center gap-2">
          <span className="grid size-9 place-items-center rounded-lg bg-primary/10 text-base text-primary">
            🔑
          </span>
          <div>
            <p className="font-display text-sm font-extrabold text-accent">
              Token de API REST
            </p>
            <p className="text-[11px] text-slate-500">
              Use este token para autenticar exportações em tempo real.
            </p>
          </div>
        </div>

        {token ? (
          <div className="mt-4 space-y-2">
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
              <code className="flex-1 truncate font-mono text-[11px] text-accent">
                {token}
              </code>
              <button
                type="button"
                onClick={copy}
                className="rounded-md border border-primary/20 bg-primary/10 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-primary hover:bg-primary/20"
              >
                {copied ? "✓ copiado" : "copiar"}
              </button>
            </div>
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-bold uppercase tracking-wider text-warning">
                ⚠ Guarde este token — ele não será exibido novamente.
              </p>
              <button
                type="button"
                onClick={generate}
                className="text-[10px] font-bold uppercase tracking-wider text-slate-500 hover:text-accent"
              >
                regenerar
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={generate}
            className="mt-4 w-full rounded-xl bg-gradient-to-r from-primary to-indigo-700 px-4 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-md shadow-primary/30 transition-opacity hover:opacity-95"
          >
            Gerar Token de API REST
          </button>
        )}
      </div>

      <div className="rounded-2xl border border-slate-100 bg-surface p-5 shadow-sm">
        <p className="font-display text-sm font-extrabold text-accent">
          Exportação de dados em tempo real
        </p>
        <p className="mt-1 text-[11px] text-slate-500">
          Faça requisições autenticadas para receber respostas conforme são
          coletadas.
        </p>

        <div className="mt-3 space-y-3">
          <CodeBlock
            label="GET · listar respostas (streaming)"
            code={`curl -N https://api.demoscopio.app/v1/responses/stream \\
  -H "Authorization: Bearer ${token ?? "<SEU_TOKEN>"}" \\
  -H "Accept: text/event-stream"`}
          />
          <CodeBlock
            label="GET · exportar CSV de uma pesquisa"
            code={`curl https://api.demoscopio.app/v1/surveys/{id}/export.csv \\
  -H "Authorization: Bearer ${token ?? "<SEU_TOKEN>"}" \\
  -o respostas.csv`}
          />
          <CodeBlock
            label="POST · webhook de novas respostas"
            code={`curl -X POST https://api.demoscopio.app/v1/webhooks \\
  -H "Authorization: Bearer ${token ?? "<SEU_TOKEN>"}" \\
  -H "Content-Type: application/json" \\
  -d '{"url":"https://seu-app.com/hook","event":"response.created"}'`}
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <ApiStat label="Endpoints" value="24" />
        <ApiStat label="Rate limit" value="600/min" />
        <ApiStat label="Latência p95" value="148ms" />
      </div>

      <div className="rounded-2xl border border-slate-100 bg-surface p-5 shadow-sm">
        <p className="font-display text-sm font-extrabold text-accent">
          Documentação & SDKs
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {[
            { l: "OpenAPI 3.1", t: "JSON / YAML" },
            { l: "Postman", t: "Collection oficial" },
            { l: "SDK JavaScript", t: "npm i @demoscopio/sdk" },
            { l: "SDK Python", t: "pip install demoscopio" },
          ].map((it) => (
            <div
              key={it.l}
              className="rounded-xl border border-slate-200 bg-slate-50 p-3"
            >
              <p className="text-[11px] font-bold text-accent">{it.l}</p>
              <p className="text-[10px] text-slate-500">{it.t}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CodeBlock({ label, code }: { label: string; code: string }) {
  return (
    <div>
      <p className="mb-1 text-[10px] font-bold uppercase tracking-widest text-slate-400">
        {label}
      </p>
      <pre className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-900 px-3 py-2.5 font-mono text-[10.5px] leading-relaxed text-slate-100">
        {code}
      </pre>
    </div>
  );
}

function ApiStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-100 bg-surface p-3 text-center shadow-sm">
      <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400">
        {label}
      </p>
      <p className="mt-0.5 font-display text-sm font-extrabold tabular-nums text-accent">
        {value}
      </p>
    </div>
  );
}

function Header() {
  return (
    <header className="sticky top-0 z-10 space-y-3 border-b border-slate-200 bg-surface/80 px-5 py-4 backdrop-blur-md">
      <div className="flex items-center justify-between">
        <div>
          <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-primary">
            <span className="inline-block size-1.5 rounded-full bg-primary" />
            Administração
          </p>
          <h1 className="font-display text-lg font-extrabold leading-tight text-accent">
            Painel do Administrador
          </h1>
        </div>
        <div className="grid size-10 place-items-center rounded-full border border-primary/20 bg-primary/10 font-bold text-primary">
          AD
        </div>
      </div>
      <TopTabs />
    </header>
  );
}

function SectionHeader({ title, trailing }: { title: string; trailing?: string }) {
  return (
    <div className="mb-4 flex items-center justify-between">
      <h2 className="font-display text-sm font-bold uppercase tracking-tight text-accent">{title}</h2>
      {trailing && (
        <span className="rounded bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-500">
          {trailing}
        </span>
      )}
    </div>
  );
}

function ProfileCard({
  user,
  onUpdate,
}: {
  user: ReturnType<typeof useAuth>["user"];
  onUpdate: ReturnType<typeof useAuth>["updateProfile"];
}) {
  const [name, setName] = useState(user?.name ?? "");
  const [hue, setHue] = useState(user?.avatarHue ?? 220);
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [saved, setSaved] = useState<"profile" | "password" | null>(null);

  const initials = (name || user?.email || "U")
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const saveProfile = () => {
    onUpdate({ name, avatarHue: hue });
    setSaved("profile");
    setTimeout(() => setSaved(null), 1800);
  };

  const savePassword = () => {
    if (!pw || pw !== pw2) return;
    setPw("");
    setPw2("");
    setSaved("password");
    setTimeout(() => setSaved(null), 1800);
  };

  return (
    <div className="space-y-3">
      <div className="rounded-2xl border border-slate-100 bg-surface p-5 shadow-sm">
        <div className="flex items-center gap-4">
          <div
            className="grid size-16 place-items-center rounded-2xl text-lg font-extrabold text-white shadow-sm"
            style={{ background: `hsl(${hue}, 65%, 45%)` }}
          >
            {initials}
          </div>
          <div className="flex-1">
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
              {user?.role}
            </p>
            <p className="text-sm font-bold text-accent">{user?.email}</p>
            <p className="text-[11px] text-slate-500">{user?.company}</p>
          </div>
        </div>

        <div className="mt-5 space-y-3">
          <ProfileField label="Nome" value={name} onChange={setName} />
          <div>
            <span className="mb-1 block text-[10px] font-bold uppercase tracking-widest text-slate-500">
              Cor do Avatar
            </span>
            <input
              type="range"
              min={0}
              max={360}
              value={hue}
              onChange={(e) => setHue(Number(e.target.value))}
              className="w-full accent-primary"
              style={{
                background: "linear-gradient(to right, hsl(0,70%,50%), hsl(60,70%,50%), hsl(120,70%,50%), hsl(180,70%,50%), hsl(240,70%,50%), hsl(300,70%,50%), hsl(360,70%,50%))",
                borderRadius: 999,
                height: 6,
              }}
            />
          </div>
          <button
            type="button"
            onClick={saveProfile}
            className="w-full rounded-lg bg-accent px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-bg transition-opacity hover:opacity-90"
          >
            Salvar perfil
          </button>
          {saved === "profile" && (
            <p className="text-center text-[10px] font-bold uppercase tracking-widest text-success">
              ✓ Perfil atualizado
            </p>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-100 bg-surface p-5 shadow-sm">
        <p className="mb-3 text-[10px] font-bold uppercase tracking-widest text-slate-500">
          Alterar Senha
        </p>
        <div className="space-y-3">
          <ProfileField label="Nova senha" value={pw} onChange={setPw} type="password" />
          <ProfileField label="Confirmar senha" value={pw2} onChange={setPw2} type="password" />
          {pw && pw2 && pw !== pw2 && (
            <p className="text-[10px] font-bold uppercase tracking-wider text-danger">
              As senhas não coincidem
            </p>
          )}
          <button
            type="button"
            onClick={savePassword}
            disabled={!pw || pw !== pw2}
            className="w-full rounded-lg border border-primary/30 bg-primary/10 px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-primary transition-colors hover:bg-primary/20 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Atualizar senha
          </button>
          {saved === "password" && (
            <p className="text-center text-[10px] font-bold uppercase tracking-widest text-success">
              ✓ Senha atualizada
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function ProfileField({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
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
        className="w-full rounded-lg border border-slate-200 bg-bg px-3 py-2 text-sm text-accent shadow-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary"
      />
    </label>
  );
}
