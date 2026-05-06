import { useEffect, useState, useCallback } from "react";
import { View, Text, StyleSheet, FlatList, Image, RefreshControl, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { api, COLORS } from "../../src/api";
import { useAuth } from "../../src/auth";

const STATUS: any = {
  new: { label: "Nouvo", color: "#3B82F6" },
  preparing: { label: "Pwepare", color: "#F59E0B" },
  shipped: { label: "Voye", color: "#8B5CF6" },
  delivered: { label: "Livre", color: COLORS.success },
  cancelled: { label: "Anile", color: COLORS.error },
};

export default function Orders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get("/orders/mine");
      setOrders(data);
    } catch {} finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.bg }} edges={["top"]}>
      <View style={styles.header}>
        <Text style={styles.title}>{user?.role === "artisan" ? "Kòmand Resevwa" : "Kòmand Mwen yo"}</Text>
        <Text style={styles.sub}>{orders.length} kòmand</Text>
      </View>

      {loading ? (
        <ActivityIndicator color={COLORS.primary} style={{ marginTop: 40 }} />
      ) : orders.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="cube-outline" size={56} color={COLORS.textMuted} />
          <Text style={styles.emptyText}>Ou poko gen kòmand</Text>
          <Text style={styles.emptySub}>Pwodwi ou achte ap parèt isit la</Text>
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(i) => i.id}
          contentContainerStyle={{ padding: 16, gap: 10 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} />}
          renderItem={({ item }) => {
            const s = STATUS[item.status] || STATUS.new;
            return (
              <View style={styles.card}>
                <Image source={{ uri: item.product_image }} style={styles.img} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemTitle} numberOfLines={1}>{item.product_title}</Text>
                  <Text style={styles.itemSub}>#{item.id.slice(0, 8)} • {item.shipping_city}</Text>
                  <View style={styles.row}>
                    <Text style={styles.amount}>${item.total_usd.toFixed(0)}</Text>
                    <View style={[styles.badge, { backgroundColor: s.color + "22" }]}>
                      <Text style={[styles.badgeText, { color: s.color }]}>{s.label}</Text>
                    </View>
                  </View>
                </View>
              </View>
            );
          }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: { padding: 16 },
  title: { fontSize: 24, fontWeight: "800", color: COLORS.text },
  sub: { fontSize: 13, color: COLORS.textMuted, marginTop: 4 },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", padding: 40, gap: 10 },
  emptyText: { fontSize: 16, fontWeight: "700", color: COLORS.text, marginTop: 12 },
  emptySub: { fontSize: 13, color: COLORS.textMuted },
  card: { flexDirection: "row", gap: 12, backgroundColor: COLORS.surface, padding: 12, borderRadius: 14, borderWidth: 1, borderColor: COLORS.border, alignItems: "center" },
  img: { width: 64, height: 64, borderRadius: 10, backgroundColor: COLORS.border },
  itemTitle: { fontWeight: "700", color: COLORS.text, fontSize: 14 },
  itemSub: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 8 },
  amount: { fontWeight: "800", fontSize: 16, color: COLORS.primary },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  badgeText: { fontSize: 11, fontWeight: "700" },
});
