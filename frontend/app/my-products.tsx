import { useEffect, useState, useCallback } from "react";
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity, Image, TextInput,
  FlatList, Alert, KeyboardAvoidingView, Platform, ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { api, COLORS } from "../src/api";

const CATS = ["Penti", "Eskilti", "Valiz/Sandal", "Rad/Bijou", "Seramik", "Enstriman", "Lòt"];
const PLACEHOLDER_IMG = "https://images.unsplash.com/photo-1542166498816-dcf3df2db47e?w=400";

export default function MyProducts() {
  const router = useRouter();
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [edit, setEdit] = useState<any>(null);
  const [f, setF] = useState({ title: "", description: "", price_htg: "", price_usd: "", category: "Penti", stock: "1", image_base64: "" });

  const load = useCallback(async () => {
    try {
      const me = await api.get("/auth/me");
      const { data } = await api.get("/products");
      setProducts(data.filter((p: any) => p.artisan_id === me.data.id));
    } catch {} finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const open = (p: any | null = null) => {
    setEdit(p);
    setF(p ? {
      title: p.title, description: p.description,
      price_htg: String(p.price_htg), price_usd: String(p.price_usd),
      category: p.category, stock: String(p.stock), image_base64: p.image_base64 || "",
    } : { title: "", description: "", price_htg: "", price_usd: "", category: "Penti", stock: "1", image_base64: "" });
    setShowForm(true);
  };

  const submit = async () => {
    if (!f.title || !f.price_htg) return Alert.alert("Erè", "Antre tit ak pri");
    const payload = {
      title: f.title, description: f.description,
      price_htg: parseFloat(f.price_htg), price_usd: parseFloat(f.price_usd) || parseFloat(f.price_htg) / 130,
      category: f.category, stock: parseInt(f.stock) || 1,
      image_base64: f.image_base64 || PLACEHOLDER_IMG,
    };
    try {
      if (edit) await api.put(`/products/${edit.id}`, payload);
      else await api.post("/products", payload);
      setShowForm(false);
      setEdit(null);
      await load();
    } catch (e: any) {
      Alert.alert("Erè", e?.response?.data?.detail || "Pwoblèm");
    }
  };

  const del = async (id: string) => {
    Alert.alert("Sipèsyon", "Ou sèten?", [
      { text: "Anile" },
      { text: "Wi", onPress: async () => { await api.delete(`/products/${id}`); await load(); } },
    ]);
  };

  if (loading) return <View style={styles.center}><ActivityIndicator color={COLORS.primary} /></View>;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.bg }} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}><Ionicons name="chevron-back" size={26} color={COLORS.text} /></TouchableOpacity>
        <Text style={styles.title}>Pwòdwi Mwen</Text>
        <TouchableOpacity onPress={() => open(null)} testID="add-product-btn">
          <Ionicons name="add-circle" size={28} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      {showForm ? (
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
          <ScrollView contentContainerStyle={{ padding: 14 }}>
            <Text style={styles.formTitle}>{edit ? "Modifye" : "Ajoute"} Pwòdwi</Text>
            <View style={styles.field}><TextInput placeholder="Tit pwodwi" value={f.title} onChangeText={(v) => setF({ ...f, title: v })} style={styles.input} placeholderTextColor={COLORS.textMuted} /></View>
            <View style={[styles.field, { height: 80, alignItems: "flex-start", paddingTop: 12 }]}>
              <TextInput placeholder="Deskripsyon" value={f.description} onChangeText={(v) => setF({ ...f, description: v })} style={[styles.input, { height: 60 }]} multiline placeholderTextColor={COLORS.textMuted} />
            </View>
            <View style={{ flexDirection: "row", gap: 8 }}>
              <View style={[styles.field, { flex: 1 }]}><TextInput placeholder="Pri HTG" value={f.price_htg} onChangeText={(v) => setF({ ...f, price_htg: v })} style={styles.input} keyboardType="numeric" placeholderTextColor={COLORS.textMuted} /></View>
              <View style={[styles.field, { flex: 1 }]}><TextInput placeholder="Pri USD" value={f.price_usd} onChangeText={(v) => setF({ ...f, price_usd: v })} style={styles.input} keyboardType="numeric" placeholderTextColor={COLORS.textMuted} /></View>
            </View>
            <View style={[styles.field, { width: 130 }]}><TextInput placeholder="Stock" value={f.stock} onChangeText={(v) => setF({ ...f, stock: v })} style={styles.input} keyboardType="numeric" placeholderTextColor={COLORS.textMuted} /></View>
            <Text style={styles.label}>Kategori</Text>
            <View style={styles.chips}>
              {CATS.map((c) => (
                <TouchableOpacity key={c} style={[styles.chip, f.category === c && styles.chipActive]} onPress={() => setF({ ...f, category: c })}>
                  <Text style={[styles.chipText, f.category === c && { color: "#fff" }]}>{c}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.field}><TextInput placeholder="URL imaj (opsyonèl)" value={f.image_base64} onChangeText={(v) => setF({ ...f, image_base64: v })} style={styles.input} placeholderTextColor={COLORS.textMuted} /></View>
            {f.image_base64 ? <Image source={{ uri: f.image_base64 }} style={{ width: "100%", height: 150, borderRadius: 12, marginTop: 8 }} /> : null}
            <View style={{ flexDirection: "row", gap: 8, marginTop: 16 }}>
              <TouchableOpacity style={[styles.btn, { flex: 1, backgroundColor: COLORS.bgAlt, borderColor: COLORS.border }]} onPress={() => setShowForm(false)}>
                <Text style={[styles.btnText, { color: COLORS.text }]}>Anile</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.btn, { flex: 1 }]} onPress={submit}>
                <Text style={styles.btnText}>{edit ? "Modifye" : "Sove"}</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      ) : (
        <FlatList
          data={products}
          keyExtractor={(p) => p.id}
          contentContainerStyle={{ padding: 12, gap: 10 }}
          ListEmptyComponent={<Text style={styles.empty}>Ou poko gen pwodwi. Klike + pou ajoute.</Text>}
          renderItem={({ item }) => (
            <View style={styles.row}>
              <Image source={{ uri: item.image_base64 }} style={styles.thumb} />
              <View style={{ flex: 1 }}>
                <Text style={styles.itemTitle} numberOfLines={1}>{item.title}</Text>
                <Text style={styles.itemMeta}>{item.category} · Stock: {item.stock}</Text>
                <Text style={styles.itemPrice}>{item.price_htg.toLocaleString()} HTG · {item.sales} vant</Text>
              </View>
              <View style={{ gap: 6 }}>
                <TouchableOpacity onPress={() => open(item)} style={styles.iconAction}>
                  <Ionicons name="create-outline" size={18} color={COLORS.primary} />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => del(item.id)} style={styles.iconAction}>
                  <Ionicons name="trash-outline" size={18} color={COLORS.error} />
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: COLORS.bg },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 14, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  title: { fontSize: 18, fontWeight: "900", color: COLORS.text },
  formTitle: { fontSize: 17, fontWeight: "900", marginBottom: 14, color: COLORS.text },
  field: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, paddingHorizontal: 14, minHeight: 46, marginBottom: 8 },
  input: { flex: 1, fontSize: 14, color: COLORS.text },
  label: { color: COLORS.textMuted, fontSize: 12, fontWeight: "700", marginTop: 8, marginBottom: 6 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surface },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { color: COLORS.text, fontSize: 12 },
  btn: { backgroundColor: COLORS.primary, paddingVertical: 14, borderRadius: 999, alignItems: "center", borderWidth: 2, borderColor: COLORS.secondaryDark },
  btnText: { color: "#fff", fontWeight: "900", letterSpacing: 1 },
  empty: { textAlign: "center", color: COLORS.textMuted, marginTop: 60 },
  row: { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: COLORS.surface, padding: 10, borderRadius: 12, borderWidth: 1, borderColor: COLORS.border },
  thumb: { width: 60, height: 60, borderRadius: 8, backgroundColor: COLORS.bgAlt },
  itemTitle: { fontWeight: "800", color: COLORS.text, fontSize: 13 },
  itemMeta: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  itemPrice: { fontSize: 12, color: COLORS.primary, fontWeight: "800", marginTop: 2 },
  iconAction: { width: 32, height: 32, borderRadius: 8, backgroundColor: COLORS.bgAlt, alignItems: "center", justifyContent: "center" },
});
