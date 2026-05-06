import { useEffect, useState } from "react";
import {
  View, Text, ScrollView, StyleSheet, Image, TouchableOpacity, ActivityIndicator, Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { api, COLORS } from "../../src/api";
import { useAuth } from "../../src/auth";

export default function ProductDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const router = useRouter();
  const [p, setP] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [buying, setBuying] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get(`/products/${id}`);
        setP(data);
      } catch {} finally { setLoading(false); }
    })();
  }, [id]);

  const buy = async () => {
    setBuying(true);
    try {
      await api.post("/orders", {
        product_id: id,
        quantity: 1,
        shipping_city: user?.city || "Pòtoprens",
        shipping_country: "Haiti",
      });
      Alert.alert("Siksè!", "Kòmand ou voye. Atizan an pral kontakte w.", [
        { text: "Wè kòmand mwen", onPress: () => router.replace("/(tabs)/orders") },
      ]);
    } catch (e: any) {
      Alert.alert("Erè", e?.response?.data?.detail || "Pwoblèm");
    } finally {
      setBuying(false);
    }
  };

  if (loading || !p) {
    return (
      <View style={[styles.container, { alignItems: "center", justifyContent: "center" }]}>
        <ActivityIndicator color={COLORS.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView>
        <View>
          <Image source={{ uri: p.image_base64 }} style={styles.img} />
          <SafeAreaView style={styles.topBar} edges={["top"]}>
            <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn}>
              <Ionicons name="chevron-back" size={22} color={COLORS.text} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconBtn}>
              <Ionicons name="heart-outline" size={22} color={COLORS.text} />
            </TouchableOpacity>
          </SafeAreaView>
        </View>

        <View style={styles.content}>
          <View style={styles.crumbs}>
            <Text style={styles.crumbText}>Akèy</Text>
            <Ionicons name="chevron-forward" size={12} color={COLORS.textMuted} />
            <Text style={styles.crumbText}>{p.category}</Text>
            <Ionicons name="chevron-forward" size={12} color={COLORS.textMuted} />
            <Text style={[styles.crumbText, { color: COLORS.text }]}>{p.title}</Text>
          </View>

          <Text style={styles.title}>{p.title}</Text>

          <View style={styles.metaRow}>
            <View style={styles.rating}>
              <Ionicons name="star" size={14} color="#F59E0B" />
              <Text style={styles.ratingText}>{p.rating}</Text>
              <Text style={styles.ratingSub}>({p.sales} vant)</Text>
            </View>
            <View style={styles.location}>
              <Ionicons name="location-outline" size={14} color={COLORS.textMuted} />
              <Text style={styles.ratingSub}>{p.city}</Text>
            </View>
          </View>

          <View style={styles.priceWrap}>
            <Text style={styles.priceUsd}>${p.price_usd}</Text>
            <Text style={styles.priceHtg}>{p.price_htg.toLocaleString()} HTG</Text>
          </View>

          <View style={styles.artisanCard}>
            <View style={styles.artisanAvatar}>
              <Ionicons name="person" size={22} color={COLORS.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.artisanLabel}>Atizan</Text>
              <Text style={styles.artisanName}>{p.artisan_name}</Text>
            </View>
            <TouchableOpacity style={styles.contactBtn}>
              <Ionicons name="chatbubble-outline" size={16} color={COLORS.primary} />
              <Text style={styles.contactText}>Mesaj</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.sectionTitle}>Deskripsyon</Text>
          <Text style={styles.description}>{p.description}</Text>

          <View style={styles.specs}>
            <View style={styles.specItem}>
              <Ionicons name="cube-outline" size={18} color={COLORS.primary} />
              <Text style={styles.specText}>{p.stock} an stock</Text>
            </View>
            <View style={styles.specItem}>
              <Ionicons name="airplane-outline" size={18} color={COLORS.primary} />
              <Text style={styles.specText}>Livrezon entènasyonal</Text>
            </View>
            <View style={styles.specItem}>
              <Ionicons name="shield-checkmark-outline" size={18} color={COLORS.primary} />
              <Text style={styles.specText}>Garanti otantik</Text>
            </View>
          </View>

          <View style={{ height: 100 }} />
        </View>
      </ScrollView>

      <SafeAreaView style={styles.bottomBar} edges={["bottom"]}>
        <TouchableOpacity style={styles.cartBtn}>
          <Ionicons name="cart-outline" size={22} color={COLORS.primary} />
        </TouchableOpacity>
        <TouchableOpacity testID="buy-now-btn" style={styles.buyBtn} onPress={buy} disabled={buying}>
          <Text style={styles.buyText}>{buying ? "Tann..." : "Achte Kounye a"}</Text>
        </TouchableOpacity>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  img: { width: "100%", height: 360, backgroundColor: COLORS.border },
  topBar: { position: "absolute", top: 0, left: 0, right: 0, flexDirection: "row", justifyContent: "space-between", padding: 12 },
  iconBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.95)", alignItems: "center", justifyContent: "center" },
  content: { padding: 18, backgroundColor: COLORS.bg, marginTop: -22, borderTopLeftRadius: 24, borderTopRightRadius: 24 },
  crumbs: { flexDirection: "row", alignItems: "center", gap: 4, marginBottom: 8 },
  crumbText: { color: COLORS.textMuted, fontSize: 11 },
  title: { fontSize: 22, fontWeight: "800", color: COLORS.text, marginBottom: 8 },
  metaRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 12 },
  rating: { flexDirection: "row", alignItems: "center", gap: 4 },
  ratingText: { fontWeight: "700", color: COLORS.text },
  ratingSub: { fontSize: 12, color: COLORS.textMuted },
  location: { flexDirection: "row", alignItems: "center", gap: 4 },
  priceWrap: { flexDirection: "row", alignItems: "baseline", gap: 12, marginBottom: 18 },
  priceUsd: { fontSize: 30, fontWeight: "800", color: COLORS.primary },
  priceHtg: { fontSize: 14, color: COLORS.textMuted, fontWeight: "600" },
  artisanCard: { flexDirection: "row", alignItems: "center", gap: 12, padding: 12, backgroundColor: COLORS.surface, borderRadius: 14, borderWidth: 1, borderColor: COLORS.border, marginBottom: 18 },
  artisanAvatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: "#FFF7EE", alignItems: "center", justifyContent: "center" },
  artisanLabel: { fontSize: 11, color: COLORS.textMuted },
  artisanName: { fontWeight: "700", color: COLORS.text },
  contactBtn: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: COLORS.primary },
  contactText: { color: COLORS.primary, fontSize: 12, fontWeight: "700" },
  sectionTitle: { fontSize: 16, fontWeight: "800", color: COLORS.text, marginBottom: 8 },
  description: { color: COLORS.textMuted, lineHeight: 21, fontSize: 14, marginBottom: 18 },
  specs: { gap: 10 },
  specItem: { flexDirection: "row", alignItems: "center", gap: 10 },
  specText: { color: COLORS.text, fontSize: 13 },
  bottomBar: { position: "absolute", bottom: 0, left: 0, right: 0, backgroundColor: COLORS.surface, flexDirection: "row", padding: 12, gap: 10, borderTopWidth: 1, borderTopColor: COLORS.border, alignItems: "center" },
  cartBtn: { width: 54, height: 54, borderRadius: 18, backgroundColor: "#FFF7EE", alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: COLORS.primary },
  buyBtn: { flex: 1, height: 54, borderRadius: 18, backgroundColor: COLORS.primary, alignItems: "center", justifyContent: "center" },
  buyText: { color: "#fff", fontWeight: "800", fontSize: 16 },
});
