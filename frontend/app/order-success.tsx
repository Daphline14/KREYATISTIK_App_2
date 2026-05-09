import { View, Text, StyleSheet, TouchableOpacity, Animated } from "react-native";
import { useEffect, useRef } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { COLORS } from "../src/api";

export default function OrderSuccess() {
  const { txid } = useLocalSearchParams<{ txid: string }>();
  const router = useRouter();
  const scale = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(scale, { toValue: 1, friction: 5, useNativeDriver: true }).start();
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Animated.View style={[styles.checkOuter, { transform: [{ scale }] }]}>
          <View style={styles.checkInner}>
            <Ionicons name="checkmark" size={70} color="#fff" />
          </View>
        </Animated.View>
        <Text style={styles.title}>ACHA W LA VALIDE</Text>
        <Text style={styles.sub}>Mèsi pou konfyans ou nan KREYATISTIK</Text>

        {txid && (
          <View style={styles.txCard}>
            <Text style={styles.txLabel}>ID Tranzaksyon</Text>
            <Text style={styles.txid}>{txid}</Text>
          </View>
        )}

        <View style={styles.actions}>
          <TouchableOpacity style={styles.primaryBtn} onPress={() => router.replace("/(tabs)/home")}>
            <Text style={styles.primaryText}>Kontinye Achte</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.secondaryBtn} onPress={() => router.replace("/(tabs)/profile")}>
            <Ionicons name="time-outline" size={16} color={COLORS.primary} />
            <Text style={styles.secondaryText}>Wè Kòmand Mwen</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24 },
  checkOuter: { width: 160, height: 160, borderRadius: 80, borderWidth: 3, borderColor: COLORS.success, borderStyle: "dashed", alignItems: "center", justifyContent: "center", marginBottom: 22 },
  checkInner: { width: 120, height: 120, borderRadius: 60, backgroundColor: COLORS.success, alignItems: "center", justifyContent: "center" },
  title: { fontSize: 22, fontWeight: "900", color: COLORS.text, letterSpacing: 1.5, textAlign: "center" },
  sub: { color: COLORS.textMuted, fontSize: 13, marginTop: 8, textAlign: "center" },
  txCard: { backgroundColor: COLORS.bgAlt, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 10, marginTop: 18 },
  txLabel: { color: COLORS.textMuted, fontSize: 10, letterSpacing: 1 },
  txid: { color: COLORS.primary, fontWeight: "900", fontSize: 14, marginTop: 4 },
  actions: { width: "100%", marginTop: 30, gap: 10 },
  primaryBtn: { backgroundColor: COLORS.primary, paddingVertical: 16, borderRadius: 999, alignItems: "center", borderWidth: 2, borderColor: COLORS.secondaryDark },
  primaryText: { color: "#fff", fontWeight: "900", letterSpacing: 1 },
  secondaryBtn: { flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 6, paddingVertical: 14, borderRadius: 999, borderWidth: 1.5, borderColor: COLORS.primary },
  secondaryText: { color: COLORS.primary, fontWeight: "800" },
});
