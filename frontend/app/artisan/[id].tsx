import { useEffect, useState } from "react";
import {
  View, Text, ScrollView, StyleSheet, Image, TouchableOpacity, ActivityIndicator, FlatList,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { api, COLORS, LOGO_URL } from "../../src/api";

export default function ArtisanPublic() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try { const { data } = await api.get(`/artisans/${id}`); setData(data); }
      catch {} finally { setLoading(false); }
    })();
  }, [id]);

  if (loading || !data) {
    return <View style={styles.center}><ActivityIndicator color={COLORS.primary} /></View>;
  }
  const u = data.user;
  const s = data.stats;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.bg }} edges={["top"]}>
      <ScrollView>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}><Ionicons name="chevron-back" size={26} color={COLORS.text} /></TouchableOpacity>
          <Image source={{ uri: LOGO_URL }} style={styles.logo} />
          <TouchableOpacity><Ionicons name="settings-outline" size={22} color={COLORS.text} /></TouchableOpacity>
        </View>

        <View style={styles.profile}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{u.first_name[0]}{u.last_name[0]}</Text>
          </View>
          <Text style={styles.name}>{u.first_name?.toUpperCase()} {u.last_name?.toUpperCase()}</Text>
          <Text style={styles.role}>{u.craft_category} / Atizan</Text>
          <Text style={styles.locInfo}>
            <Ionicons name="people" size={12} color={COLORS.primary} /> {(s.subscribers / 1000).toFixed(1)}k abòne
            {"   "}
            <Ionicons name="location" size={12} color={COLORS.secondary} /> {u.city}, Ayiti
          </Text>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{s.products_count}</Text>
            <Text style={styles.statLabel}>Pwòdwi</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>${s.sales_total.toFixed(0)}</Text>
            <Text style={styles.statLabel}>Lavant</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{s.orders_count}</Text>
            <Text style={styles.statLabel}>Kòmann</Text>
          </View>
        </View>

        <View style={styles.actionsRow}>
          <TouchableOpacity style={styles.followBtn}>
            <Ionicons name="heart" size={16} color="#fff" />
            <Text style={styles.followText}>Swiv</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.msgBtn}>
            <Ionicons name="chatbubble-outline" size={16} color={COLORS.primary} />
            <Text style={styles.msgText}>Mesaj</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Galri atis la</Text>
        <Text style={styles.kicker}>KOLEKSYON</Text>
        <FlatList
          data={data.products}
          keyExtractor={(p: any) => p.id}
          numColumns={2}
          scrollEnabled={false}
          contentContainerStyle={{ padding: 12, gap: 10 }}
          columnWrapperStyle={{ gap: 10 }}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.prodCard} onPress={() => router.push(`/product/${item.id}`)}>
              <Image source={{ uri: item.image_base64 }} style={styles.prodImg} />
              <Text style={styles.prodTitle} numberOfLines={1}>{item.title}</Text>
              <Text style={styles.prodPrice}>{item.price_htg.toLocaleString()} HTG</Text>
            </TouchableOpacity>
          )}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: COLORS.bg },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 14 },
  logo: { width: 40, height: 40, borderRadius: 20 },
  profile: { alignItems: "center", padding: 16, gap: 4 },
  avatar: { width: 100, height: 100, borderRadius: 50, backgroundColor: COLORS.primary, alignItems: "center", justifyContent: "center", borderWidth: 4, borderColor: COLORS.bgAlt, marginBottom: 8 },
  avatarText: { color: "#fff", fontSize: 32, fontWeight: "900" },
  name: { fontSize: 17, fontWeight: "900", color: COLORS.text, letterSpacing: 1 },
  role: { fontSize: 12, color: COLORS.primary, fontWeight: "700" },
  locInfo: { fontSize: 12, color: COLORS.textMuted, marginTop: 4 },
  statsRow: { flexDirection: "row", marginHorizontal: 16, backgroundColor: COLORS.surface, borderRadius: 14, borderWidth: 1, borderColor: COLORS.border, paddingVertical: 14 },
  statBox: { flex: 1, alignItems: "center" },
  statValue: { fontSize: 18, fontWeight: "900", color: COLORS.text },
  statLabel: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  actionsRow: { flexDirection: "row", gap: 10, marginHorizontal: 16, marginTop: 12 },
  followBtn: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, backgroundColor: COLORS.primary, paddingVertical: 12, borderRadius: 999 },
  followText: { color: "#fff", fontWeight: "800" },
  msgBtn: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, borderWidth: 1.5, borderColor: COLORS.primary, paddingVertical: 12, borderRadius: 999 },
  msgText: { color: COLORS.primary, fontWeight: "800" },
  sectionTitle: { fontSize: 15, fontWeight: "900", color: COLORS.text, marginHorizontal: 16, marginTop: 22 },
  kicker: { color: COLORS.secondary, fontSize: 11, fontWeight: "900", letterSpacing: 2, marginHorizontal: 16, marginTop: 10 },
  prodCard: { flex: 1, backgroundColor: COLORS.surface, borderRadius: 12, overflow: "hidden", borderWidth: 1, borderColor: COLORS.border },
  prodImg: { width: "100%", height: 130, backgroundColor: COLORS.bgAlt },
  prodTitle: { fontWeight: "700", color: COLORS.text, fontSize: 12, padding: 8, paddingBottom: 2 },
  prodPrice: { fontWeight: "800", color: COLORS.primary, fontSize: 12, paddingHorizontal: 8, paddingBottom: 8 },
});
