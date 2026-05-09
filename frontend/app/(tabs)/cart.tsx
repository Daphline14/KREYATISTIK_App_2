import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useCart } from "../../src/cart";
import { COLORS } from "../../src/api";

export default function Cart() {
  const router = useRouter();
  const { items, toggle, toggleAll, remove, setQty, totalHtg, selectedItems } = useCart();
  const allSelected = items.length > 0 && items.every((i) => i.selected);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.bg }} edges={["top"]}>
      <View style={styles.header}>
        <Text style={styles.title}>Panye ({items.length})</Text>
        <View style={{ flexDirection: "row", gap: 14 }}>
          <TouchableOpacity><Ionicons name="heart-outline" size={22} color={COLORS.text} /></TouchableOpacity>
          <TouchableOpacity><Ionicons name="time-outline" size={22} color={COLORS.text} /></TouchableOpacity>
        </View>
      </View>

      {items.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="basket-outline" size={64} color={COLORS.textMuted} />
          <Text style={styles.emptyTitle}>Panye w vid</Text>
          <Text style={styles.emptySub}>Ajoute pwodwi pou achte</Text>
          <TouchableOpacity style={styles.shopBtn} onPress={() => router.push("/(tabs)/home")}>
            <Text style={styles.shopText}>Pase Achte</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <FlatList
            data={items}
            keyExtractor={(i) => i.id}
            contentContainerStyle={{ padding: 12, gap: 10, paddingBottom: 180 }}
            renderItem={({ item }) => (
              <View style={styles.row}>
                <TouchableOpacity onPress={() => toggle(item.id)} style={styles.checkbox}>
                  {item.selected && <Ionicons name="checkmark" size={16} color="#fff" />}
                </TouchableOpacity>
                <Image source={{ uri: item.image }} style={styles.img} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemTitle} numberOfLines={1}>{item.title}</Text>
                  <Text style={styles.itemArtisan}>{item.artisan_name}</Text>
                  <View style={styles.qtyRow}>
                    <TouchableOpacity onPress={() => setQty(item.id, item.quantity - 1)} style={styles.qtyBtn}>
                      <Ionicons name="remove" size={14} color={COLORS.text} />
                    </TouchableOpacity>
                    <Text style={styles.qty}>{item.quantity}</Text>
                    <TouchableOpacity onPress={() => setQty(item.id, item.quantity + 1)} style={styles.qtyBtn}>
                      <Ionicons name="add" size={14} color={COLORS.text} />
                    </TouchableOpacity>
                  </View>
                </View>
                <View style={{ alignItems: "flex-end" }}>
                  <Text style={styles.price}>{(item.price_htg * item.quantity).toLocaleString()} HTG</Text>
                  <TouchableOpacity onPress={() => remove(item.id)}>
                    <Ionicons name="trash-outline" size={18} color={COLORS.error} />
                  </TouchableOpacity>
                </View>
              </View>
            )}
          />
          <View style={styles.bottomBar}>
            <TouchableOpacity style={styles.allRow} onPress={() => toggleAll(!allSelected)}>
              <View style={[styles.checkbox, allSelected && { backgroundColor: COLORS.primary, borderColor: COLORS.primary }]}>
                {allSelected && <Ionicons name="checkmark" size={16} color="#fff" />}
              </View>
              <Text style={styles.allText}>Tout</Text>
            </TouchableOpacity>
            <View style={{ flex: 1, alignItems: "center" }}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalAmt}>{totalHtg.toLocaleString()} HTG</Text>
            </View>
            <TouchableOpacity
              testID="pay-btn"
              style={[styles.payBtn, selectedItems.length === 0 && { opacity: 0.5 }]}
              disabled={selectedItems.length === 0}
              onPress={() => router.push("/checkout")}
            >
              <Text style={styles.payText}>PEYE</Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 16 },
  title: { fontSize: 22, fontWeight: "900", color: COLORS.text },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", padding: 40, gap: 6 },
  emptyTitle: { fontSize: 17, fontWeight: "800", color: COLORS.text, marginTop: 14 },
  emptySub: { color: COLORS.textMuted, fontSize: 13 },
  shopBtn: { marginTop: 18, backgroundColor: COLORS.primary, paddingVertical: 12, paddingHorizontal: 30, borderRadius: 999 },
  shopText: { color: "#fff", fontWeight: "800" },
  row: { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: COLORS.surface, padding: 10, borderRadius: 12, borderWidth: 1, borderColor: COLORS.border },
  checkbox: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: COLORS.border, alignItems: "center", justifyContent: "center" },
  img: { width: 60, height: 60, borderRadius: 8, backgroundColor: COLORS.bgAlt },
  itemTitle: { fontWeight: "700", color: COLORS.text, fontSize: 13 },
  itemArtisan: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  qtyRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 6 },
  qtyBtn: { width: 24, height: 24, borderRadius: 6, backgroundColor: COLORS.bgAlt, alignItems: "center", justifyContent: "center" },
  qty: { fontWeight: "800", color: COLORS.text },
  price: { fontWeight: "900", color: COLORS.primary, fontSize: 13, marginBottom: 6 },
  bottomBar: { position: "absolute", bottom: 0, left: 0, right: 0, flexDirection: "row", alignItems: "center", padding: 14, gap: 10, backgroundColor: COLORS.surface, borderTopWidth: 1, borderTopColor: COLORS.border },
  allRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  allText: { fontWeight: "700", color: COLORS.text },
  totalLabel: { color: COLORS.textMuted, fontSize: 11 },
  totalAmt: { fontWeight: "900", fontSize: 16, color: COLORS.text },
  payBtn: { backgroundColor: COLORS.success, paddingHorizontal: 28, paddingVertical: 14, borderRadius: 999, borderWidth: 2, borderColor: "#2A6A2A" },
  payText: { color: "#fff", fontWeight: "900", letterSpacing: 2, fontSize: 14 },
});
