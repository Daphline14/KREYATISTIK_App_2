import { useEffect, useState, useCallback } from "react";
import {
  View, Text, ScrollView, StyleSheet, Image, TouchableOpacity, TextInput,
  FlatList, RefreshControl, ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { api, COLORS, LOGO_URL } from "../../src/api";
import { useAuth } from "../../src/auth";

const CATS = ["Tout", "Valiz/Sandal", "Rad/Bijou", "Penti", "Eskilti", "Enstriman"];

export default function Home() {
  const router = useRouter();
  const { user } = useAuth();
  const [tab, setTab] = useState<"products" | "makers">("products");
  const [products, setProducts] = useState<any[]>([]);
  const [makers, setMakers] = useState<any[]>([]);
  const [cat, setCat] = useState("Tout");
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const [pRes, aRes] = await Promise.all([
        api.get("/products", { params: { category: cat === "Tout" ? "all" : cat, q } }),
        api.get("/artisans"),
      ]);
      setProducts(pRes.data);
      setMakers(aRes.data);
    } catch {} finally { setLoading(false); setRefreshing(false); }
  }, [cat, q]);

  useEffect(() => { load(); }, [load]);

  const renderProduct = ({ item }: any) => (
    <TouchableOpacity
      testID={`product-card-${item.id}`}
      style={styles.card}
      onPress={() => router.push(`/product/${item.id}`)}
    >
      <Image source={{ uri: item.image_base64 }} style={styles.cardImg} />
      {item.discount_pct > 0 && (
        <View style={styles.discountBadge}>
          <Text style={styles.discountText}>RABÈ {item.discount_pct}%</Text>
        </View>
      )}
      <View style={styles.cardBody}>
        <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
        <Text style={styles.cardPrice}>{item.price_htg.toLocaleString()} HTG</Text>
      </View>
    </TouchableOpacity>
  );

  const renderMaker = ({ item }: any) => (
    <TouchableOpacity style={styles.makerCard} onPress={() => router.push(`/artisan/${item.id}`)}>
      <View style={styles.makerAvatar}>
        <Text style={styles.makerInit}>{item.first_name?.[0]}{item.last_name?.[0]}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.makerName}>{item.shop_name || `${item.first_name} ${item.last_name}`}</Text>
        <Text style={styles.makerSub}>
          <Ionicons name="location-outline" size={11} /> {item.city || "Ayiti"}
        </Text>
        <Text style={styles.makerStat}>{item.products_count} pwodwi · {(item.subscribers / 1000).toFixed(1)}k abòne</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={COLORS.secondary} />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Image source={{ uri: LOGO_URL }} style={styles.logo} />
        <View style={styles.searchBar}>
          <Ionicons name="search" size={16} color={COLORS.textMuted} />
          <TextInput
            testID="search-input"
            placeholder="Chache..."
            value={q} onChangeText={setQ} onSubmitEditing={load}
            style={styles.searchInput}
            placeholderTextColor={COLORS.textMuted}
          />
        </View>
        <TouchableOpacity onPress={() => router.push("/atis")}>
          <Ionicons name="sparkles" size={22} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      {/* Tabs Pwòdwi / Fabrikan */}
      <View style={styles.tabRow}>
        <TouchableOpacity
          testID="tab-products"
          style={[styles.tabBtn, tab === "products" && styles.tabActive]}
          onPress={() => setTab("products")}
        >
          <Text style={[styles.tabText, tab === "products" && styles.tabTextActive]}>Pwòdwi</Text>
        </TouchableOpacity>
        <TouchableOpacity
          testID="tab-makers"
          style={[styles.tabBtn, tab === "makers" && styles.tabActive]}
          onPress={() => setTab("makers")}
        >
          <Text style={[styles.tabText, tab === "makers" && styles.tabTextActive]}>Fabrikan</Text>
        </TouchableOpacity>
      </View>

      {/* Categories */}
      {tab === "products" && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 12, gap: 8, paddingVertical: 8 }}
          style={{ flexGrow: 0, maxHeight: 50 }}
        >
          {CATS.map((c) => (
            <TouchableOpacity key={c} testID={`cat-${c}`}
              style={[styles.chip, cat === c && styles.chipActive]}
              onPress={() => setCat(c)}>
              <Text style={[styles.chipText, cat === c && { color: "#fff" }]}>{c}</Text>
            </TouchableOpacity>
          ))}
          {user?.role === "artisan" && (
            <TouchableOpacity style={[styles.chip, { backgroundColor: COLORS.primary }]} onPress={() => router.push("/my-products")}>
              <Ionicons name="add" size={16} color="#fff" />
            </TouchableOpacity>
          )}
        </ScrollView>
      )}

      {loading ? (
        <ActivityIndicator color={COLORS.primary} style={{ marginTop: 30 }} />
      ) : tab === "products" ? (
        <FlatList
          key="products-grid"
          data={products}
          keyExtractor={(i) => i.id}
          renderItem={renderProduct}
          numColumns={3}
          contentContainerStyle={{ padding: 8, gap: 8 }}
          columnWrapperStyle={{ gap: 8 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} />}
        />
      ) : (
        <FlatList
          key="makers-list"
          data={makers}
          keyExtractor={(i) => i.id}
          renderItem={renderMaker}
          contentContainerStyle={{ padding: 12, gap: 10 }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 12, paddingVertical: 10, backgroundColor: COLORS.bgAlt, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  logo: { width: 36, height: 36, borderRadius: 18 },
  searchBar: { flex: 1, flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: COLORS.surface, borderRadius: 999, paddingHorizontal: 14, height: 38, borderWidth: 1, borderColor: COLORS.border },
  searchInput: { flex: 1, fontSize: 13, color: COLORS.text },
  tabRow: { flexDirection: "row", backgroundColor: COLORS.bgAlt, paddingHorizontal: 12, gap: 12, paddingVertical: 6 },
  tabBtn: { paddingVertical: 10, paddingHorizontal: 18 },
  tabActive: { borderBottomWidth: 3, borderBottomColor: COLORS.primary },
  tabText: { color: COLORS.textMuted, fontWeight: "700", fontSize: 14 },
  tabTextActive: { color: COLORS.primary },
  chip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 999, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surface, justifyContent: "center" },
  chipActive: { backgroundColor: COLORS.secondary, borderColor: COLORS.secondary },
  chipText: { color: COLORS.text, fontSize: 12, fontWeight: "600" },
  card: { flex: 1, backgroundColor: COLORS.surface, borderRadius: 12, overflow: "hidden", borderWidth: 1, borderColor: COLORS.border },
  cardImg: { width: "100%", height: 100, backgroundColor: COLORS.bgAlt },
  discountBadge: { position: "absolute", top: 6, left: 6, backgroundColor: COLORS.error, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  discountText: { color: "#fff", fontSize: 9, fontWeight: "900" },
  cardBody: { padding: 6 },
  cardTitle: { fontSize: 11, fontWeight: "700", color: COLORS.text },
  cardPrice: { fontSize: 12, fontWeight: "800", color: COLORS.primary, marginTop: 2 },
  makerCard: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: COLORS.surface, padding: 12, borderRadius: 14, borderWidth: 1, borderColor: COLORS.border },
  makerAvatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: COLORS.primary, alignItems: "center", justifyContent: "center" },
  makerInit: { color: "#fff", fontWeight: "900", fontSize: 16 },
  makerName: { fontWeight: "800", color: COLORS.text },
  makerSub: { color: COLORS.textMuted, fontSize: 11, marginTop: 2 },
  makerStat: { color: COLORS.primary, fontSize: 11, fontWeight: "700", marginTop: 2 },
});
