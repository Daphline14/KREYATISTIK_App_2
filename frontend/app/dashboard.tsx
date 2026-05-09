import { useEffect, useState } from "react";
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Image, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { api, COLORS } from "../src/api";
import { useAuth } from "../src/auth";

export default function Dashboard() {
  const { user } = useAuth();
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try { const { data } = await api.get("/dashboard/artisan"); setData(data); }
      catch {} finally { setLoading(false); }
    })();
  }, []);

  if (loading) return <View style={styles.center}><ActivityIndicator color={COLORS.primary} /></View>;
  const maxSales = Math.max(...(data?.weekly_sales?.map((d: any) => d.total) || [1]), 1);
  const status: any = { new: { l: "Nouvo", c: "#3498DB" }, preparing: { l: "Pwepare", c: "#F39C12" }, shipped: { l: "Voye", c: "#9B59B6" }, delivered: { l: "Livre", c: COLORS.success }, cancelled: { l: "Anile", c: COLORS.error }};

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.bg }} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}><Ionicons name="chevron-back" size={26} color={COLORS.text} /></TouchableOpacity>
        <Text style={styles.title}>Tablo Bò</Text>
        <TouchableOpacity onPress={() => router.push("/my-products")}>
          <Ionicons name="add-circle" size={28} color={COLORS.primary} />
        </TouchableOpacity>
      </View>
      <ScrollView contentContainerStyle={{ padding: 12, gap: 14 }}>
        <View style={styles.kpiGrid}>
          <View style={[styles.kpi, { backgroundColor: COLORS.primary }]}>
            <Ionicons name="cash-outline" size={20} color="#fff" />
            <Text style={styles.kpiVal}>${(data?.revenue_usd || 0).toFixed(0)}</Text>
            <Text style={styles.kpiLab}>Chif dafè</Text>
          </View>
          <View style={[styles.kpi, { backgroundColor: COLORS.secondary }]}>
            <Ionicons name="cube-outline" size={20} color="#fff" />
            <Text style={styles.kpiVal}>{data?.orders_count || 0}</Text>
            <Text style={styles.kpiLab}>Kòmand</Text>
          </View>
          <View style={[styles.kpi, { backgroundColor: COLORS.accent }]}>
            <Ionicons name="time-outline" size={20} color="#fff" />
            <Text style={styles.kpiVal}>{data?.pending_orders || 0}</Text>
            <Text style={styles.kpiLab}>Annatant</Text>
          </View>
          <View style={[styles.kpi, { backgroundColor: COLORS.bgAlt, borderWidth: 1, borderColor: COLORS.border }]}>
            <Ionicons name="mail-outline" size={20} color={COLORS.primary} />
            <Text style={[styles.kpiVal, { color: COLORS.text }]}>{data?.unread_messages || 0}</Text>
            <Text style={[styles.kpiLab, { color: COLORS.textMuted }]}>Mesaj</Text>
          </View>
        </View>

        <Text style={styles.section}>Lavant Semèn</Text>
        <View style={styles.chart}>
          {data?.weekly_sales?.map((d: any, i: number) => (
            <View key={i} style={styles.barCol}>
              <View style={styles.barWrap}>
                <View style={[styles.bar, { height: Math.max(8, (d.total / maxSales) * 110) }]} />
              </View>
              <Text style={styles.barLab}>{d.day}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.section}>Kòmand Resan</Text>
        {(data?.recent_orders || []).slice(0, 5).map((o: any) => {
          const s = status[o.status] || status.new;
          return (
            <View key={o.id} style={styles.orderRow}>
              <Image source={{ uri: o.product_image }} style={styles.orderImg} />
              <View style={{ flex: 1 }}>
                <Text style={styles.orderTitle} numberOfLines={1}>{o.product_title}</Text>
                <Text style={styles.orderSub}>{o.buyer_name} · {o.shipping_city}</Text>
              </View>
              <View style={{ alignItems: "flex-end" }}>
                <Text style={styles.orderAmt}>${o.total_usd.toFixed(0)}</Text>
                <View style={[styles.badge, { backgroundColor: s.c + "22" }]}>
                  <Text style={[styles.badgeT, { color: s.c }]}>{s.l}</Text>
                </View>
              </View>
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: COLORS.bg },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 14, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  title: { fontSize: 18, fontWeight: "900", color: COLORS.text },
  kpiGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  kpi: { width: "48.5%", padding: 12, borderRadius: 14, gap: 4 },
  kpiVal: { color: "#fff", fontSize: 22, fontWeight: "900", marginTop: 6 },
  kpiLab: { color: "rgba(255,255,255,0.85)", fontSize: 11, fontWeight: "700" },
  section: { fontSize: 15, fontWeight: "900", color: COLORS.text, marginTop: 6 },
  chart: { flexDirection: "row", gap: 6, height: 150, alignItems: "flex-end", backgroundColor: COLORS.surface, padding: 12, borderRadius: 14, borderWidth: 1, borderColor: COLORS.border },
  barCol: { flex: 1, alignItems: "center", gap: 4 },
  barWrap: { flex: 1, justifyContent: "flex-end", width: "100%" },
  bar: { backgroundColor: COLORS.primary, borderTopLeftRadius: 6, borderTopRightRadius: 6, width: "65%", alignSelf: "center" },
  barLab: { fontSize: 11, color: COLORS.textMuted, fontWeight: "700" },
  orderRow: { flexDirection: "row", alignItems: "center", gap: 10, padding: 10, backgroundColor: COLORS.surface, borderRadius: 12, borderWidth: 1, borderColor: COLORS.border },
  orderImg: { width: 44, height: 44, borderRadius: 8, backgroundColor: COLORS.bgAlt },
  orderTitle: { fontWeight: "700", color: COLORS.text, fontSize: 13 },
  orderSub: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  orderAmt: { fontWeight: "900", color: COLORS.text },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, marginTop: 4 },
  badgeT: { fontSize: 10, fontWeight: "800" },
});
