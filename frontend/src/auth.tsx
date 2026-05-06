import React, { createContext, useContext, useEffect, useState } from "react";
import { api, setToken } from "./api";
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
};

type AuthCtx = {
  user: User | null;
  loading: boolean;
  signIn: (token: string, user: User) => Promise<void>;
  signOut: () => Promise<void>;
  refresh: () => Promise<void>;
};

const Ctx = createContext<AuthCtx>({} as AuthCtx);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    try {
      const token = await AsyncStorage.getItem("token");
      if (!token) {
        setUser(null);
        return;
      }
      const { data } = await api.get("/auth/me");
      setUser(data);
    } catch {
      setUser(null);
      await setToken(null);
    }
  };

  useEffect(() => {
    (async () => {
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

  return <Ctx.Provider value={{ user, loading, signIn, signOut, refresh }}>{children}</Ctx.Provider>;
}

export const useAuth = () => useContext(Ctx);

export const t = (key: string, lang: "ht" | "fr" | "en" = "ht") => {
  const dict: Record<string, Record<string, string>> = {
    ht: {
      welcome: "Byenveni",
      login: "Konekte",
      register: "Enskri",
      email: "Imèl",
      password: "Modpas",
      forgot: "Bliye modpas?",
      no_account: "Pa gen kont? Enskri",
      have_account: "Gen kont deja? Konekte",
      home: "Akèy",
      cart: "Panye",
      messages: "Mesaj",
      profile: "Pwofil",
      dashboard: "Tablo Bò",
      atis: "Atis Nimerik",
      buy_now: "Achte Kounye a",
      add_to_cart: "Ajoute nan panye",
      products: "Pwodwi",
      categories: "Kategori",
      search: "Chèche...",
    },
  };
  return dict[lang]?.[key] || key;
};
