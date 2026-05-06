import { useEffect, useState } from "react";
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity, Image, ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { api, COLORS } from "../../src/api";
import { useAuth } from "../../src/auth";

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState<7 | 30 | 90>(7);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get("/dashboard/artisan");
        setData(data);
      } catch {} finally { setLoading(false); }
    })();
  }, []);

  if (loading) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator color={COLORS.primary} />
      </SafeAreaView>
    );
  }

  const maxSales = Math.max(...(data?.weekly_sales?.map((d: any) => d.total) || [1]), 1);
  const statusColor: any = {
    new: "#3B82F6", preparing: "#F59E0B", shipped: "#8B5CF6",
    delivered: "#22C55E", cancelled: "#EF4444",
  };
  const statusLabel: any = {
    new: "Nouvo", preparing: "Pwepare", shipped: "Voye", delivered: "Livre", cancelled: "Anile",
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.bg }} edges={["top"]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <Text style={styles.hello}>Bonjou,</Text>
            <Text style={styles.name}>{user?.first_name} {user?.last_name}</Text>
            <Text style={styles.shop}>{user?.shop_name || "Boutik"}</Text>
          </View>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user?.first_name?.[0]}</Text>
          </View>
        </View>

        {/* KPI Cards */}
        <View style={styles.kpiGrid}>
          <View style={[styles.kpiCard, { backgroundColor: COLORS.primary }]}>
            <Ionicons name="cash-outline" size={22} color="#fff" />
            <Text style={styles.kpiValue}>${(data?.revenue_usd || 0).toFixed(0)}</Text>
            <Text style={styles.kpiLabel}>Chif dafè</Text>
            <Text style={styles.kpiSub}>{(data?.revenue_htg || 0).toLocaleString()} HTG</Text>
          </View>
          <View style={[styles.kpiCard, { backgroundColor: COLORS.secondary }]}>
            <Ionicons name="cube-outline" size={22} color="#fff" />
            <Text style={styles.kpiValue}>{data?.orders_count || 0}</Text>
            <Text style={styles.kpiLabel}>Total kòmand</Text>
            <Text style={styles.kpiSub}>↑ 12% mwa pase</Text>
          </View>
          <View style={[styles.kpiCard, { backgroundColor: "#1C1917" }]}>
            <Ionicons name="time-outline" size={22} color="#fff" />
            <Text style={styles.kpiValue}>{data?.pending_orders || 0}</Text>
            <Text style={styles.kpiLabel}>Annatant</Text>
          </View>
          <View style={[styles.kpiCard, { backgroundColor: "#FFF7EE", borderWidth: 1, borderColor: COLORS.border }]}>
            <Ionicons name="mail-outline" size={22} color={COLORS.primary} />
            <Text style={[styles.kpiValue, { color: COLORS.text }]}>{data?.unread_messages || 0}</Text>
            <Text style={[styles.kpiLabel, { color: COLORS.textMuted }]}>Mesaj</Text>
          </View>
        </View>

        {/* Sales Chart */}
        <View style={styles.section}>
          <View style={styles.sectionHead}>
            <Text style={styles.sectionTitle}>Lavant Semèn</Text>
            <View style={styles.periodRow}>
              {[7, 30, 90].map((p) => (
                <TouchableOpacity key={p} onPress={() => setPeriod(p as any)}
                  style={[styles.periodBtn, period === p && { backgroundColor: COLORS.primary }]}>
                  <Text style={[styles.periodText, period === p && { color: "#fff" }]}>{p}j</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          <View style={styles.chart}>
            {data?.weekly_sales?.map((d: any, i: number) => (
              <View key={i} style={styles.barCol}>
                <View style={styles.barWrap}>
                  <View style={[styles.bar, { height: Math.max(8, (d.total / maxSales) * 110) }]} />
                </View>
                <Text style={styles.barLabel}>{d.day}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Top Products */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Top Pwodwi</Text>
          {(data?.top_products || []).slice(0, 5).map((p: any, i: number) => (
            <View key={p.id} style={styles.topRow}>
              <Text style={styles.topRank}>#{i + 1}</Text>
              <Image source={{ uri: p.image_base64 }} style={styles.topImg} />
              <View style={{ flex: 1 }}>
                <Text style={styles.topTitle} numberOfLines={1}>{p.title}</Text>
                <View style={styles.progressTrack}>
                  <View style={[styles.progressFill, { width: `${Math.min(100, (p.sales / 30) * 100)}%` }]} />
                </View>
              </View>
              <Text style={styles.topSales}>{p.sales}</Text>
            </View>
          ))}
        </View>

        {/* Recent Orders */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Kòmand Resan</Text>
          {(data?.recent_orders || []).length === 0 && (
            <Text style={styles.empty}>Pa gen kòmand pou kounye a</Text>
          )}
          {(data?.recent_orders || []).slice(0, 5).map((o: any) => (
            <View key={o.id} style={styles.orderRow}>
              <Image source={{ uri: o.product_image }} style={styles.orderImg} />
              <View style={{ flex: 1 }}>
                <Text style={styles.orderTitle} numberOfLines={1}>{o.product_title}</Text>
                <Text style={styles.orderSub}>{o.buyer_name} • {o.shipping_city}</Text>
              </View>
              <View style={{ alignItems: "flex-end" }}>
                <Text style={styles.orderAmt}>${o.total_usd.toFixed(0)}</Text>
                <View style={[styles.statusBadge, { backgroundColor: (statusColor[o.status] || COLORS.textMuted) + "22" }]}>
                  <Text style={[styles.statusText, { color: statusColor[o.status] || COLORS.textMuted }]}>
                    {statusLabel[o.status]}
                  </Text>
                </View>
              </View>
            </View>
          ))}
        </View>

        {/* Training */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Fòmasyon Rekòmande</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingRight: 16 }}>
            {[
              { t: "Foto Pwodwi", d: "5:42", img: "https://images.unsplash.com/photo-1542166498816-dcf3df2db47e?w=400" },
              { t: "Maketing Dijital", d: "8:15", img: "https://images.unsplash.com/photo-1753164726184-d53cdacdd1bd?w=400" },
              { t: "Jere Kòmand", d: "6:30", img: "https://images.unsplash.com/photo-1609054691436-fc8d64bf9a62?w=400" },
            ].map((v, i) => (
              <View key={i} style={styles.videoCard}>
                <Image source={{ uri: v.img }} style={styles.videoImg} />
                <View style={styles.playOverlay}>
                  <Ionicons name="play-circle" size={36} color="#fff" />
                </View>
                <Text style={styles.videoTitle}>{v.t}</Text>
                <Text style={styles.videoDur}>{v.d}</Text>
              </View>
            ))}
          </ScrollView>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: COLORS.bg },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 16 },
  hello: { color: COLORS.textMuted, fontSize: 13 },
  name: { fontSize: 22, fontWeight: "800", color: COLORS.text },
  shop: { fontSize: 12, color: COLORS.primary, fontWeight: "600", marginTop: 2 },
  avatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: COLORS.primary, alignItems: "center", justifyContent: "center" },
  avatarText: { color: "#fff", fontSize: 18, fontWeight: "800" },
  kpiGrid: { flexDirection: "row", flexWrap: "wrap", paddingHorizontal: 16, gap: 10 },
  kpiCard: { width: "48%", padding: 14, borderRadius: 16, gap: 4 },
  kpiValue: { color: "#fff", fontSize: 24, fontWeight: "800", marginTop: 6 },
  kpiLabel: { color: "rgba(255,255,255,0.85)", fontSize: 12, fontWeight: "600" },
  kpiSub: { color: "rgba(255,255,255,0.7)", fontSize: 10, marginTop: 2 },
  section: { paddingHorizontal: 16, marginTop: 22 },
  sectionHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  sectionTitle: { fontSize: 18, fontWeight: "800", color: COLORS.text, marginBottom: 10 },
  periodRow: { flexDirection: "row", gap: 4, backgroundColor: COLORS.surface, padding: 4, borderRadius: 999, borderWidth: 1, borderColor: COLORS.border },
  periodBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999 },
  periodText: { fontSize: 11, fontWeight: "700", color: COLORS.textMuted },
  chart: { flexDirection: "row", gap: 8, height: 150, alignItems: "flex-end", backgroundColor: COLORS.surface, padding: 14, borderRadius: 16, borderWidth: 1, borderColor: COLORS.border },
  barCol: { flex: 1, alignItems: "center", gap: 6 },
  barWrap: { flex: 1, justifyContent: "flex-end", width: "100%" },
  bar: { backgroundColor: COLORS.primary, borderTopLeftRadius: 6, borderTopRightRadius: 6, width: "70%", alignSelf: "center" },
  barLabel: { fontSize: 11, color: COLORS.textMuted, fontWeight: "600" },
  topRow: { flexDirection: "row", alignItems: "center", gap: 10, padding: 10, backgroundColor: COLORS.surface, borderRadius: 12, marginBottom: 8, borderWidth: 1, borderColor: COLORS.border },
  topRank: { fontWeight: "800", color: COLORS.primary, width: 24 },
  topImg: { width: 44, height: 44, borderRadius: 8, backgroundColor: COLORS.border },
  topTitle: { fontWeight: "700", color: COLORS.text, fontSize: 13 },
  progressTrack: { height: 6, backgroundColor: COLORS.border, borderRadius: 3, marginTop: 6, overflow: "hidden" },
  progressFill: { height: "100%", backgroundColor: COLORS.primary },
  topSales: { fontWeight: "800", color: COLORS.text },
  empty: { color: COLORS.textMuted, textAlign: "center", padding: 20 },
  orderRow: { flexDirection: "row", alignItems: "center", gap: 10, padding: 10, backgroundColor: COLORS.surface, borderRadius: 12, marginBottom: 8, borderWidth: 1, borderColor: COLORS.border },
  orderImg: { width: 50, height: 50, borderRadius: 10, backgroundColor: COLORS.border },
  orderTitle: { fontWeight: "700", color: COLORS.text, fontSize: 13 },
  orderSub: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  orderAmt: { fontWeight: "800", color: COLORS.text },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, marginTop: 4 },
  statusText: { fontSize: 10, fontWeight: "700" },
  videoCard: { width: 180, backgroundColor: COLORS.surface, borderRadius: 14, overflow: "hidden", borderWidth: 1, borderColor: COLORS.border },
  videoImg: { width: "100%", height: 100, backgroundColor: COLORS.border },
  playOverlay: { position: "absolute", top: 30, left: 0, right: 0, alignItems: "center" },
  videoTitle: { padding: 8, paddingBottom: 2, fontWeight: "700", color: COLORS.text, fontSize: 13 },
  videoDur: { paddingHorizontal: 8, paddingBottom: 8, color: COLORS.textMuted, fontSize: 11 },
});
