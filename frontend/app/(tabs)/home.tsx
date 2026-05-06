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

const CATEGORIES = ["all", "Penti", "Eskilti", "Tekstil", "Bijou", "Seramik"];

export default function Home() {
  const router = useRouter();
  const { user } = useAuth();
  const [products, setProducts] = useState<any[]>([]);
  const [cat, setCat] = useState("all");
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [offline, setOffline] = useState(false);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get("/products", { params: { category: cat, q } });
      setProducts(data);
      setOffline(false);
    } catch {
      setOffline(true);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [cat, q]);

  useEffect(() => { load(); }, [load]);

  const renderProduct = ({ item }: any) => (
    <TouchableOpacity
      testID={`product-card-${item.id}`}
      style={styles.card}
      onPress={() => router.push(`/product/${item.id}`)}
    >
      <Image source={{ uri: item.image_base64 }} style={styles.cardImg} />
      <View style={styles.cardBody}>
        <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
        <Text style={styles.cardArtisan} numberOfLines={1}>
          <Ionicons name="location-outline" size={11} /> {item.city}
        </Text>
        <View style={styles.cardFooter}>
          <Text style={styles.price}>${item.price_usd}</Text>
          <View style={styles.rating}>
            <Ionicons name="star" size={12} color="#F59E0B" />
            <Text style={styles.ratingText}>{item.rating}</Text>
          </View>
        </View>
        <Text style={styles.priceHtg}>{item.price_htg.toLocaleString()} HTG</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {offline && (
        <View style={styles.offlineBanner} testID="offline-banner">
          <Ionicons name="cloud-offline" size={14} color="#fff" />
          <Text style={styles.offlineText}>Mòd off-line — done ki estoke</Text>
        </View>
      )}

      <View style={styles.header}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <Image source={{ uri: LOGO_URL }} style={styles.logo} />
          <View>
            <Text style={styles.greet}>Bonjou, {user?.first_name}</Text>
            <Text style={styles.greetSub}>Dekouvri atizana ayisyen</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.iconBtn}>
          <Ionicons name="notifications-outline" size={22} color={COLORS.text} />
          <View style={styles.badge} />
        </TouchableOpacity>
      </View>

      <View style={styles.searchWrap}>
        <Ionicons name="search" size={18} color={COLORS.textMuted} />
        <TextInput
          testID="search-input"
          placeholder="Chèche pwodwi, atizan..."
          value={q}
          onChangeText={setQ}
          onSubmitEditing={load}
          style={styles.searchInput}
          placeholderTextColor={COLORS.textMuted}
        />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} />}
      >
        <View style={styles.heroBanner}>
          <Image
            source={{ uri: "https://images.unsplash.com/photo-1742648592366-b8b0c847fa00?w=900" }}
            style={styles.heroImg}
          />
          <View style={styles.heroOverlay}>
            <Text style={styles.heroTitle}>Atizana Ayisyen</Text>
            <Text style={styles.heroSub}>Bèl pwodwi, dirèk nan men kreyatè</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Kategori</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingRight: 16 }}>
            {CATEGORIES.map((c) => (
              <TouchableOpacity
                key={c}
                testID={`cat-${c}`}
                style={[styles.chip, cat === c && { backgroundColor: COLORS.primary, borderColor: COLORS.primary }]}
                onPress={() => setCat(c)}
              >
                <Text style={[styles.chipText, cat === c && { color: "#fff" }]}>
                  {c === "all" ? "Tout" : c}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Pwodwi {cat !== "all" ? cat : ""}</Text>
          {loading ? (
            <ActivityIndicator color={COLORS.primary} style={{ marginTop: 30 }} />
          ) : (
            <FlatList
              data={products}
              keyExtractor={(i) => i.id}
              renderItem={renderProduct}
              numColumns={2}
              scrollEnabled={false}
              columnWrapperStyle={{ gap: 12 }}
              contentContainerStyle={{ gap: 12 }}
            />
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  offlineBanner: { backgroundColor: COLORS.accent, flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 6, paddingVertical: 6 },
  offlineText: { color: "#fff", fontSize: 12, fontWeight: "600" },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingVertical: 12 },
  logo: { width: 40, height: 40, borderRadius: 12 },
  greet: { fontSize: 15, fontWeight: "700", color: COLORS.text },
  greetSub: { fontSize: 12, color: COLORS.textMuted },
  iconBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.surface, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: COLORS.border },
  badge: { position: "absolute", top: 8, right: 10, width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.primary },
  searchWrap: {
    marginHorizontal: 16, flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: COLORS.surface,
    borderRadius: 14, paddingHorizontal: 14, height: 46, borderWidth: 1, borderColor: COLORS.border,
  },
  searchInput: { flex: 1, fontSize: 14, color: COLORS.text },
  heroBanner: { marginHorizontal: 16, marginTop: 18, borderRadius: 18, overflow: "hidden", height: 140, backgroundColor: COLORS.secondary },
  heroImg: { width: "100%", height: "100%" },
  heroOverlay: { position: "absolute", bottom: 0, left: 0, right: 0, padding: 14, backgroundColor: "rgba(0,0,0,0.45)" },
  heroTitle: { color: "#fff", fontSize: 18, fontWeight: "800" },
  heroSub: { color: "#FFE0C2", fontSize: 12, marginTop: 2 },
  section: { paddingHorizontal: 16, marginTop: 22 },
  sectionTitle: { fontSize: 18, fontWeight: "800", color: COLORS.text, marginBottom: 12 },
  chip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surface },
  chipText: { color: COLORS.text, fontSize: 13, fontWeight: "600" },
  card: { flex: 1, backgroundColor: COLORS.surface, borderRadius: 16, overflow: "hidden", borderWidth: 1, borderColor: COLORS.border },
  cardImg: { width: "100%", height: 130, backgroundColor: COLORS.border },
  cardBody: { padding: 10 },
  cardTitle: { fontWeight: "700", color: COLORS.text, fontSize: 13 },
  cardArtisan: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  cardFooter: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 6 },
  price: { fontSize: 16, fontWeight: "800", color: COLORS.primary },
  priceHtg: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  rating: { flexDirection: "row", alignItems: "center", gap: 2 },
  ratingText: { fontSize: 11, fontWeight: "600", color: COLORS.text },
});
