import React, { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

type CartItem = {
  id: string; title: string; price_htg: number; price_usd: number;
  image: string; quantity: number; selected: boolean; artisan_name?: string;
};

type CartCtx = {
  items: CartItem[];
  add: (item: Omit<CartItem, "quantity" | "selected">) => Promise<void>;
  remove: (id: string) => Promise<void>;
  toggle: (id: string) => Promise<void>;
  toggleAll: (val: boolean) => Promise<void>;
  setQty: (id: string, qty: number) => Promise<void>;
  clear: () => Promise<void>;
  totalHtg: number;
  selectedItems: CartItem[];
};

const Ctx = createContext<CartCtx>({} as CartCtx);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  useEffect(() => {
    (async () => {
      const raw = await AsyncStorage.getItem("cart");
      if (raw) setItems(JSON.parse(raw));
    })();
  }, []);

  const persist = async (next: CartItem[]) => {
    setItems(next);
    await AsyncStorage.setItem("cart", JSON.stringify(next));
  };

  const add: CartCtx["add"] = async (it) => {
    const exists = items.find((x) => x.id === it.id);
    if (exists) {
      await persist(items.map((x) => (x.id === it.id ? { ...x, quantity: x.quantity + 1 } : x)));
    } else {
      await persist([...items, { ...it, quantity: 1, selected: true }]);
    }
  };
  const remove: CartCtx["remove"] = async (id) =>
    persist(items.filter((x) => x.id !== id));
  const toggle: CartCtx["toggle"] = async (id) =>
    persist(items.map((x) => (x.id === id ? { ...x, selected: !x.selected } : x)));
  const toggleAll: CartCtx["toggleAll"] = async (val) =>
    persist(items.map((x) => ({ ...x, selected: val })));
  const setQty: CartCtx["setQty"] = async (id, qty) =>
    persist(items.map((x) => (x.id === id ? { ...x, quantity: Math.max(1, qty) } : x)));
  const clear = async () => persist([]);

  const selectedItems = items.filter((x) => x.selected);
  const totalHtg = selectedItems.reduce((s, i) => s + i.price_htg * i.quantity, 0);

  return (
    <Ctx.Provider value={{ items, add, remove, toggle, toggleAll, setQty, clear, totalHtg, selectedItems }}>
      {children}
    </Ctx.Provider>
  );
}

export const useCart = () => useContext(Ctx);
