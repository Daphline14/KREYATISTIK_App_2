import { useEffect, useState } from "react";
import {
  View, Text, ScrollView, StyleSheet, Image, TouchableOpacity, ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { api, COLORS } from "../../src/api";
import { useCart } from "../../src/cart";

export default function ProductDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { add } = useCart();
  const [p, setP] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try { const { data } = await api.get(`/products/${id}`); setP(data); }
      catch {} finally { setLoading(false); }
    })();
  }, [id]);

  if (loading || !p) {
    return (
      <View style={styles.center}><ActivityIndicator color={COLORS.primary} /></View>
    );
  }

  const finalUsd = p.discount_pct ? p.price_usd * (1 - p.discount_pct / 100) : p.price_usd;
  const finalHtg = p.discount_pct ? p.price_htg * (1 - p.discount_pct / 100) : p.price_htg;

  const handleAdd = async () => {
    await add({
      id: p.id, title: p.title, price_htg: finalHtg, price_usd: finalUsd,
      image: p.image_base64, artisan_name: p.artisan_name,
    });
    router.push("/(tabs)/cart");
  };

  return (
    <View style={styles.container}>
      <ScrollView>
        <View>
          <Image source={{ uri: p.image_base64 }} style={styles.img} />
          <SafeAreaView style={styles.topBar} edges={["top"]}>
            <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn}>
              <Ionicons name="chevron-back" size={22} color={COLORS.text} />
            </TouchableOpacity>
            <View style={{ flexDirection: "row", gap: 10 }}>
              <TouchableOpacity style={styles.iconBtn}>
                <Ionicons name="heart-outline" size={22} color={COLORS.text} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.iconBtn} onPress={() => router.push("/(tabs)/cart")}>
                <Ionicons name="basket-outline" size={22} color={COLORS.text} />
              </TouchableOpacity>
            </View>
          </SafeAreaView>
          {p.discount_pct > 0 && (
            <View style={styles.discount}>
              <Text style={styles.discountText}>RABÈ {p.discount_pct}%</Text>
            </View>
          )}
        </View>

        <View style={styles.content}>
          <View style={styles.crumbs}>
            <Text style={styles.crumbText}>Akèy</Text>
            <Ionicons name="chevron-forward" size={11} color={COLORS.textMuted} />
            <Text style={styles.crumbText}>{p.category}</Text>
            <Ionicons name="chevron-forward" size={11} color={COLORS.textMuted} />
            <Text style={[styles.crumbText, { color: COLORS.text }]} numberOfLines={1}>{p.title}</Text>
          </View>

          <Text style={styles.title}>{p.title}</Text>
          <View style={styles.metaRow}>
            <View style={styles.rating}>
              <Ionicons name="star" size={13} color="#F59E0B" />
              <Text style={styles.ratingText}>{p.rating} · {p.sales} vant</Text>
            </View>
            <Text style={styles.location}><Ionicons name="location-outline" size={11} /> {p.city}</Text>
          </View>

          <View style={styles.priceWrap}>
            <Text style={styles.priceUsd}>${finalUsd.toFixed(0)}</Text>
            {p.discount_pct > 0 && <Text style={styles.priceOld}>${p.price_usd.toFixed(0)}</Text>}
            <Text style={styles.priceHtg}>{Math.round(finalHtg).toLocaleString()} HTG</Text>
          </View>

          <TouchableOpacity style={styles.artisanCard} onPress={() => router.push(`/artisan/${p.artisan_id}`)}>
            <View style={styles.artisanAvatar}>
              <Ionicons name="person" size={20} color={COLORS.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.artisanLabel}>Atizan</Text>
              <Text style={styles.artisanName}>{p.artisan_name}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.secondary} />
          </TouchableOpacity>

          <Text style={styles.sectionTitle}>Deskripsyon</Text>
          <Text style={styles.description}>{p.description}</Text>

          <View style={styles.specs}>
            <View style={styles.specItem}>
              <Ionicons name="cube-outline" size={16} color={COLORS.primary} />
              <Text style={styles.specText}>{p.stock} an stock</Text>
            </View>
            <View style={styles.specItem}>
              <Ionicons name="airplane-outline" size={16} color={COLORS.primary} />
              <Text style={styles.specText}>Livrezon entènasyonal</Text>
            </View>
            <View style={styles.specItem}>
              <Ionicons name="shield-checkmark-outline" size={16} color={COLORS.primary} />
              <Text style={styles.specText}>Garanti otantik</Text>
            </View>
          </View>
          <View style={{ height: 100 }} />
        </View>
      </ScrollView>

      <SafeAreaView style={styles.bottomBar} edges={["bottom"]}>
        <TouchableOpacity style={styles.cartBtn} onPress={handleAdd}>
          <Ionicons name="basket" size={22} color={COLORS.primary} />
        </TouchableOpacity>
        <TouchableOpacity testID="buy-now-btn" style={styles.buyBtn} onPress={async () => { await handleAdd(); router.push("/checkout"); }}>
          <Text style={styles.buyText}>Achte Kounye a</Text>
        </TouchableOpacity>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: COLORS.bg },
  img: { width: "100%", height: 360, backgroundColor: COLORS.bgAlt },
  topBar: { position: "absolute", top: 0, left: 0, right: 0, flexDirection: "row", justifyContent: "space-between", padding: 12 },
  iconBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: "rgba(245,239,228,0.95)", alignItems: "center", justifyContent: "center" },
  discount: { position: "absolute", top: 60, left: 12, backgroundColor: COLORS.error, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
  discountText: { color: "#fff", fontWeight: "900", fontSize: 11 },
  content: { padding: 18, backgroundColor: COLORS.bg, marginTop: -22, borderTopLeftRadius: 24, borderTopRightRadius: 24 },
  crumbs: { flexDirection: "row", alignItems: "center", gap: 4, marginBottom: 8 },
  crumbText: { color: COLORS.textMuted, fontSize: 11 },
  title: { fontSize: 20, fontWeight: "900", color: COLORS.text, marginBottom: 6 },
  metaRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 10 },
  rating: { flexDirection: "row", alignItems: "center", gap: 4 },
  ratingText: { fontWeight: "700", color: COLORS.text, fontSize: 12 },
  location: { color: COLORS.textMuted, fontSize: 12 },
  priceWrap: { flexDirection: "row", alignItems: "baseline", gap: 12, marginBottom: 16 },
  priceUsd: { fontSize: 28, fontWeight: "900", color: COLORS.primary },
  priceOld: { fontSize: 14, color: COLORS.textMuted, textDecorationLine: "line-through" },
  priceHtg: { fontSize: 13, color: COLORS.textMuted, fontWeight: "700" },
  artisanCard: { flexDirection: "row", alignItems: "center", gap: 10, padding: 12, backgroundColor: COLORS.surface, borderRadius: 14, borderWidth: 1, borderColor: COLORS.border, marginBottom: 16 },
  artisanAvatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.bgAlt, alignItems: "center", justifyContent: "center" },
  artisanLabel: { fontSize: 11, color: COLORS.textMuted },
  artisanName: { fontWeight: "800", color: COLORS.text, fontSize: 13 },
  sectionTitle: { fontSize: 15, fontWeight: "900", color: COLORS.text, marginBottom: 6 },
  description: { color: COLORS.textMuted, lineHeight: 20, fontSize: 13, marginBottom: 16 },
  specs: { gap: 8 },
  specItem: { flexDirection: "row", alignItems: "center", gap: 8 },
  specText: { color: COLORS.text, fontSize: 13 },
  bottomBar: { position: "absolute", bottom: 0, left: 0, right: 0, backgroundColor: COLORS.surface, flexDirection: "row", padding: 12, gap: 10, borderTopWidth: 1, borderTopColor: COLORS.border, alignItems: "center" },
  cartBtn: { width: 50, height: 50, borderRadius: 16, backgroundColor: COLORS.bgAlt, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: COLORS.primary },
  buyBtn: { flex: 1, height: 50, borderRadius: 999, backgroundColor: COLORS.primary, alignItems: "center", justifyContent: "center", borderWidth: 2, borderColor: COLORS.secondaryDark },
  buyText: { color: "#fff", fontWeight: "900", fontSize: 14, letterSpacing: 1 },
});
