import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Role = "Administrador" | "Criador" | "Gerente de Campo" | "Analista" | "Cliente";

export const ALL_ROLES: Role[] = [
  "Administrador",
  "Criador",
  "Gerente de Campo",
  "Analista",
  "Cliente",
];

export type AuthUser = {
  name: string;
  email: string;
  company: string;
  role: Role;
  avatarHue: number;
};

type AuthCtx = {
  user: AuthUser | null;
  simulatedRole: Role;
  setSimulatedRole: (r: Role) => void;
  login: (email: string) => void;
  signup: (data: { name: string; email: string; company: string }) => void;
  logout: () => void;
  updateProfile: (patch: Partial<AuthUser>) => void;
};

const Ctx = createContext<AuthCtx | null>(null);

const STORAGE_KEY = "auth.session.v1";
const ROLE_KEY = "auth.simulatedRole.v1";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [simulatedRole, setSimulatedRoleState] = useState<Role>("Administrador");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setUser(JSON.parse(raw));
      const r = localStorage.getItem(ROLE_KEY) as Role | null;
      if (r) setSimulatedRoleState(r);
    } catch {}
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    if (user) localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    else localStorage.removeItem(STORAGE_KEY);
  }, [user, hydrated]);

  useEffect(() => {
    if (hydrated) localStorage.setItem(ROLE_KEY, simulatedRole);
  }, [simulatedRole, hydrated]);

  const login = (email: string) => {
    const name = email.split("@")[0].replace(/[._-]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
    setUser({
      name: name || "Usuário",
      email,
      company: "Instituto Demoscópico",
      role: "Administrador",
      avatarHue: Math.floor(Math.random() * 360),
    });
  };

  const signup = ({ name, email, company }: { name: string; email: string; company: string }) => {
    setUser({
      name,
      email,
      company,
      role: "Administrador",
      avatarHue: Math.floor(Math.random() * 360),
    });
  };

  const logout = () => setUser(null);

  const updateProfile = (patch: Partial<AuthUser>) =>
    setUser((u) => (u ? { ...u, ...patch } : u));

  const setSimulatedRole = (r: Role) => setSimulatedRoleState(r);

  return (
    <Ctx.Provider
      value={{ user, simulatedRole, setSimulatedRole, login, signup, logout, updateProfile }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useAuth() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useAuth must be used within AuthProvider");
  return v;
}

export const ROLE_ROUTES: Record<Role, { to: string; label: string }[]> = {
  Administrador: [
    { to: "/", label: "Operacional" },
    { to: "/criador", label: "Criador" },
    { to: "/analista", label: "Analista" },
    { to: "/cliente", label: "Cliente" },
    { to: "/coleta", label: "Coleta" },
    { to: "/admin", label: "Admin" },
  ],
  Criador: [{ to: "/criador", label: "Criador" }],
  "Gerente de Campo": [
    { to: "/", label: "Operacional" },
    { to: "/coleta", label: "Coleta" },
  ],
  Analista: [{ to: "/analista", label: "Analista" }],
  Cliente: [{ to: "/cliente", label: "Cliente" }],
};
