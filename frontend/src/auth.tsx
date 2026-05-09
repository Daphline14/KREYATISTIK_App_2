import React, { createContext, useContext, useEffect, useState } from "react";
import { api, setToken, getLang, setLang as persistLang, type Lang } from "./api";
import AsyncStorage from "@react-native-async-storage/async-storage";

type User = {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  role: "buyer" | "artisan";
  shop_name?: string;
  city?: string;
  is_verified?: boolean;
  avatar_url?: string;
  bio?: string;
  phone?: string;
};

type AuthCtx = {
  user: User | null;
  loading: boolean;
  lang: Lang;
  setLanguage: (l: Lang) => Promise<void>;
  signIn: (token: string, user: User) => Promise<void>;
  signOut: () => Promise<void>;
  refresh: () => Promise<void>;
};

const Ctx = createContext<AuthCtx>({} as AuthCtx);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [lang, setLangState] = useState<Lang>("ht");

  const refresh = async () => {
    try {
      const token = await AsyncStorage.getItem("token");
      if (!token) { setUser(null); return; }
      const { data } = await api.get("/auth/me");
      setUser(data);
    } catch {
      setUser(null);
      await setToken(null);
    }
  };

  useEffect(() => {
    (async () => {
      setLangState(await getLang());
      await refresh();
      setLoading(false);
    })();
  }, []);

  const signIn = async (token: string, u: User) => {
    await setToken(token);
    setUser(u);
  };
  const signOut = async () => {
    await setToken(null);
    setUser(null);
  };
  const setLanguage = async (l: Lang) => {
    await persistLang(l);
    setLangState(l);
  };

  return (
    <Ctx.Provider value={{ user, loading, lang, setLanguage, signIn, signOut, refresh }}>
      {children}
    </Ctx.Provider>
  );
}

export const useAuth = () => useContext(Ctx);
