import { useState } from "react";
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity, TextInput, Image, Alert,
  KeyboardAvoidingView, Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { api, COLORS } from "../src/api";
import { useCart } from "../src/cart";
import { useAuth } from "../src/auth";

const METHODS = [
  { id: "moncash", label: "MonCash", color: "#E74C3C" },
  { id: "natcash", label: "NatCash", color: "#F39C12" },
  { id: "stripe", label: "Stripe (Kat)", color: "#635BFF" },
];

export default function Checkout() {
  const router = useRouter();
  const { selectedItems, totalHtg, clear } = useCart();
  const { user } = useAuth();
  const [method, setMethod] = useState<"moncash" | "natcash" | "stripe">("moncash");
  const [phone, setPhone] = useState(user?.phone || "+509");
  const [pin, setPin] = useState("");
  const [address, setAddress] = useState(`Rue Principale, ${user?.city || "Pòtoprens"}`);
  const [loading, setLoading] = useState(false);

  const totalUsd = totalHtg / 130; // fallback ratio

  const submit = async () => {
    if (!phone || phone.length < 8) return Alert.alert("Erè", "Antre nimewo telefòn ou");
    if (method !== "stripe" && pin.length < 4) return Alert.alert("Erè", "Antre PIN ou");
    if (!address) return Alert.alert("Erè", "Antre adrès livrezon");
    setLoading(true);
    try {
      const { data } = await api.post("/checkout", {
        items: selectedItems.map((i) => ({ product_id: i.id, quantity: i.quantity })),
        payment_method: method,
        phone, pin: pin || "0000",
        delivery_address: address,
        delivery_city: user?.city || "Pòtoprens",
      });
      await clear();
      router.replace({ pathname: "/order-success", params: { txid: data.transaction_id } });
    } catch (e: any) {
      Alert.alert("Erè", e?.response?.data?.detail || "Pwoblèm peyman");
    } finally { setLoading(false); }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.bg }} edges={["top"]}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}><Ionicons name="chevron-back" size={26} color={COLORS.text} /></TouchableOpacity>
          <Text style={styles.title}>Peyman</Text>
          <View style={{ width: 26 }} />
        </View>

        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 100 }}>
          <Text style={styles.section}>Fason pou peye</Text>
          <View style={styles.methodsRow}>
            {METHODS.map((m) => (
              <TouchableOpacity key={m.id}
                style={[styles.methodCard, method === m.id && { borderColor: m.color, backgroundColor: m.color + "11" }]}
                onPress={() => setMethod(m.id as any)}
              >
                {method === m.id && <Ionicons name="checkmark-circle" size={18} color={m.color} style={styles.checkIcon} />}
                <Text style={[styles.methodLabel, method === m.id && { color: m.color, fontWeight: "900" }]}>{m.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.section}>Atik ou yo</Text>
          {selectedItems.map((it) => (
            <View key={it.id} style={styles.itemRow}>
              <Image source={{ uri: it.image }} style={styles.itemImg} />
              <View style={{ flex: 1 }}>
                <Text style={styles.itemTitle} numberOfLines={1}>{it.title}</Text>
                <Text style={styles.itemQty}>× {it.quantity}</Text>
              </View>
              <Text style={styles.itemPrice}>{(it.price_htg * it.quantity).toLocaleString()} HTG</Text>
            </View>
          ))}

          <View style={styles.totalsCard}>
            <View style={styles.totalsRow}><Text style={styles.totalsLabel}>Sous total</Text><Text style={styles.totalsVal}>{totalHtg.toLocaleString()} HTG</Text></View>
            <View style={styles.totalsRow}><Text style={styles.totalsLabel}>Livrezon</Text><Text style={styles.totalsVal}>250 HTG</Text></View>
            <View style={styles.totalsRow}><Text style={[styles.totalsLabel, { fontWeight: "900", color: COLORS.text }]}>Total</Text><Text style={[styles.totalsVal, { fontWeight: "900", color: COLORS.primary, fontSize: 16 }]}>{(totalHtg + 250).toLocaleString()} HTG</Text></View>
            <Text style={styles.usdInfo}>≈ ${totalUsd.toFixed(2)} USD</Text>
          </View>

          <Text style={styles.section}>Nimewo ou</Text>
          <View style={styles.field}>
            <Ionicons name="call-outline" size={18} color={COLORS.textMuted} />
            <TextInput testID="checkout-phone" placeholder="+509..." style={styles.input} keyboardType="phone-pad"
              value={phone} onChangeText={setPhone} placeholderTextColor={COLORS.textMuted} />
          </View>

          {method !== "stripe" && (
            <>
              <Text style={styles.section}>PIN ou</Text>
              <View style={styles.field}>
                <Ionicons name="keypad-outline" size={18} color={COLORS.textMuted} />
                <TextInput testID="checkout-pin" placeholder="****" style={styles.input} keyboardType="number-pad" secureTextEntry maxLength={6}
                  value={pin} onChangeText={setPin} placeholderTextColor={COLORS.textMuted} />
              </View>
            </>
          )}

          <Text style={styles.section}>Livrezon</Text>
          <View style={styles.field}>
            <Ionicons name="location-outline" size={18} color={COLORS.textMuted} />
            <TextInput testID="checkout-address" placeholder="Adrès..." style={styles.input}
              value={address} onChangeText={setAddress} placeholderTextColor={COLORS.textMuted} />
          </View>
        </ScrollView>

        <View style={styles.bottomBar}>
          <TouchableOpacity testID="confirm-pay" style={styles.payBtn} onPress={submit} disabled={loading}>
            <Text style={styles.payText}>{loading ? "Tann..." : "PEYE"}</Text>
            <Ionicons name="arrow-forward" size={18} color="#fff" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 14, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  title: { fontSize: 18, fontWeight: "900", color: COLORS.text },
  section: { fontSize: 13, fontWeight: "900", color: COLORS.secondary, marginTop: 16, marginBottom: 8, letterSpacing: 1 },
  methodsRow: { flexDirection: "row", gap: 8 },
  methodCard: { flex: 1, padding: 12, borderRadius: 14, backgroundColor: COLORS.surface, borderWidth: 2, borderColor: COLORS.border, alignItems: "center", position: "relative" },
  methodLabel: { color: COLORS.text, fontWeight: "700", fontSize: 13 },
  checkIcon: { position: "absolute", top: 6, right: 6 },
  itemRow: { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: COLORS.surface, padding: 8, borderRadius: 10, borderWidth: 1, borderColor: COLORS.border, marginBottom: 6 },
  itemImg: { width: 44, height: 44, borderRadius: 8, backgroundColor: COLORS.bgAlt },
  itemTitle: { fontWeight: "700", fontSize: 12, color: COLORS.text },
  itemQty: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  itemPrice: { fontWeight: "800", color: COLORS.primary, fontSize: 12 },
  totalsCard: { backgroundColor: COLORS.bgAlt, padding: 14, borderRadius: 14, marginTop: 8 },
  totalsRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 6 },
  totalsLabel: { color: COLORS.textMuted, fontSize: 13 },
  totalsVal: { color: COLORS.text, fontSize: 13, fontWeight: "700" },
  usdInfo: { color: COLORS.textMuted, fontSize: 11, textAlign: "right", marginTop: 4 },
  field: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, borderRadius: 999, paddingHorizontal: 16, height: 50 },
  input: { flex: 1, fontSize: 14, color: COLORS.text },
  bottomBar: { padding: 14, borderTopWidth: 1, borderTopColor: COLORS.border, backgroundColor: COLORS.surface },
  payBtn: { flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 8, backgroundColor: COLORS.success, paddingVertical: 16, borderRadius: 999, borderWidth: 2, borderColor: "#2A6A2A" },
  payText: { color: "#fff", fontWeight: "900", letterSpacing: 2, fontSize: 15 },
});
