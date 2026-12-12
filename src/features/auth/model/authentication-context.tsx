import { API_URL } from "@/shared/config/env";
import type { ChildrenProps, Role } from "@/shared/lib/shared-types";
import { useQueryClient } from "@tanstack/react-query";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { storage } from "../lib/storage";

export interface UserSession {
  accessToken: string;
  role: Role;
  expiresAt?: Date | string;
}

interface AuthenticationContextProps {
  session: UserSession | null;
  isLoading: boolean;
  handleLogin: (session: UserSession) => Promise<void>;
  handleLogout: () => Promise<void>;
}

const SESSION_KEY = "chefnobolso.session";

const AuthenticationContext = createContext<AuthenticationContextProps | null>(
  null,
);

export function AuthenticationContextProvider({ children }: ChildrenProps) {
  const queryClient = useQueryClient();
  const sessionVersion = useRef(0);
  const [session, setSession] = useState<UserSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const version = sessionVersion.current;

    async function restoreSession() {
      let stored: UserSession | null = null;

      try {
        const raw = await storage.getItem(SESSION_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as UserSession;
          if (parsed.accessToken && parsed.role && (!parsed.expiresAt || new Date(parsed.expiresAt) >= new Date())) {
            stored = parsed;
          } else {
            await storage.removeItem(SESSION_KEY);
          }
        }
      } catch {
        await storage.removeItem(SESSION_KEY).catch(() => {});
      }

      if (cancelled || version !== sessionVersion.current) return;
      setSession(stored);
      setIsLoading(false);

      if (!stored) return;

      // Valida o token em segundo plano
      try {
        const res = await fetch(`${API_URL}/auth/me`, {
          headers: { Authorization: `Bearer ${stored.accessToken}` },
        });

        if (cancelled || version !== sessionVersion.current) return;
        if (res.status === 401 || res.status === 403 || res.status === 404) {
          await storage.removeItem(SESSION_KEY);
          queryClient.clear();
          if (!cancelled) setSession(null);
        }
      } catch {
        // offline / servidor indisponível: mantém a sessão
      }
    }

    restoreSession();
    return () => {
      cancelled = true;
    };
  }, [queryClient]);

  async function handleLogin(loginSession: UserSession) {
    sessionVersion.current += 1;
    await storage.setItem(SESSION_KEY, JSON.stringify(loginSession));
    await queryClient.cancelQueries();
    queryClient.clear();
    setSession(loginSession);
  }

  async function handleLogout() {
    sessionVersion.current += 1;
    await storage.removeItem(SESSION_KEY);
    await queryClient.cancelQueries();
    queryClient.clear();
    setSession(null);
  }

  return (
    <AuthenticationContext
      value={{ session, isLoading, handleLogin, handleLogout }}
    >
      {children}
    </AuthenticationContext>
  );
}

export const useAuthContext = () => {
  const context = useContext(AuthenticationContext);

  if (!context) {
    throw new Error(
      "useAuthContext must be used within an AuthenticationContextProvider",
    );
  }

  return context;
};
