import { View, Text, Image, StyleSheet, TouchableOpacity, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, LOGO_URL } from "../src/api";

export default function Welcome() {
  const router = useRouter();

  const RoleButton = ({ label, sub, icon, onPress, testID }: any) => (
    <Pressable
      testID={testID}
      onPress={onPress}
      style={({ pressed }) => [styles.roleBtn, pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] }]}
    >
      <View style={styles.roleIcon}>
        <Ionicons name={icon} size={28} color={COLORS.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.roleLabel}>{label}</Text>
        <Text style={styles.roleSub}>{sub}</Text>
      </View>
      <Ionicons name="chevron-forward" size={22} color={COLORS.secondary} />
    </Pressable>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.logoWrap}>
        <Image source={{ uri: LOGO_URL }} style={styles.logo} resizeMode="contain" />
        <Text style={styles.brand}>KREYATISTIK</Text>
      </View>

      <View style={{ alignItems: "center", paddingHorizontal: 24 }}>
        <Text style={styles.welcomeKicker}>BYENVINI SOU</Text>
        <Text style={styles.welcomeTitle}>Platfòm Nimerik Atizay Kreyativ</Text>
        <Text style={styles.welcomeSub}>Konekte Kreyatè Ayisyen ak Lemond</Text>
      </View>

      <View style={styles.actions}>
        <RoleButton
          testID="role-artisan"
          icon="color-palette-outline"
          label="Atis / Atizan"
          sub="Vann pwodwi w yo, jere boutik ou"
          onPress={() => router.push({ pathname: "/login", params: { role: "artisan" } })}
        />
        <RoleButton
          testID="role-buyer"
          icon="bag-handle-outline"
          label="Kliyan"
          sub="Achte atizana ayisyen otantik"
          onPress={() => router.push({ pathname: "/login", params: { role: "buyer" } })}
        />
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Pou jwenn èd, kontakte:</Text>
        <Text style={styles.footerEmail}>contact@kreyatistik.com</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, justifyContent: "space-between", paddingVertical: 30 },
  logoWrap: { alignItems: "center", marginTop: 20 },
  logo: { width: 130, height: 130 },
  brand: { color: COLORS.primary, fontSize: 24, fontWeight: "900", letterSpacing: 3, marginTop: 8 },
  welcomeKicker: { color: COLORS.secondary, fontSize: 13, fontWeight: "800", letterSpacing: 3, marginBottom: 6 },
  welcomeTitle: { color: COLORS.text, fontSize: 22, fontWeight: "800", textAlign: "center", lineHeight: 28 },
  welcomeSub: { color: COLORS.textMuted, fontSize: 13, textAlign: "center", marginTop: 8, fontStyle: "italic" },
  actions: { paddingHorizontal: 22, gap: 14 },
  roleBtn: {
    flexDirection: "row", alignItems: "center", gap: 14,
    backgroundColor: COLORS.surface, paddingVertical: 18, paddingHorizontal: 18,
    borderRadius: 999, borderWidth: 1.5, borderColor: COLORS.border,
    shadowColor: COLORS.secondary, shadowOpacity: 0.08, shadowRadius: 8, shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  roleIcon: { width: 50, height: 50, borderRadius: 25, backgroundColor: COLORS.bgAlt, alignItems: "center", justifyContent: "center" },
  roleLabel: { color: COLORS.text, fontSize: 16, fontWeight: "800" },
  roleSub: { color: COLORS.textMuted, fontSize: 12, marginTop: 2 },
  footer: { alignItems: "center", paddingBottom: 10 },
  footerText: { color: COLORS.textMuted, fontSize: 12 },
  footerEmail: { color: COLORS.primary, fontSize: 13, fontWeight: "700", marginTop: 2 },
});
