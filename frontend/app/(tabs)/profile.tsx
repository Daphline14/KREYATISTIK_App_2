import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useAuth } from "../../src/auth";
import { COLORS, LOGO_URL } from "../../src/api";

export default function Profile() {
  const { user, signOut } = useAuth();
  const router = useRouter();

  const items = [
    { icon: "person-outline", label: "Modifye pwofil" },
    { icon: "language-outline", label: "Lang (Kreyòl)" },
    { icon: "notifications-outline", label: "Notifikasyon" },
    { icon: "shield-checkmark-outline", label: "Sekirite & Vi prive" },
    { icon: "help-circle-outline", label: "Èd & Sipò" },
    { icon: "information-circle-outline", label: "Apwopo KREYATISTIK" },
  ];

  const onLogout = async () => {
    await signOut();
    router.replace("/login");
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.bg }} edges={["top"]}>
      <ScrollView>
        <View style={styles.header}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user?.first_name?.[0]}{user?.last_name?.[0]}</Text>
          </View>
          <Text style={styles.name}>{user?.first_name} {user?.last_name}</Text>
          <Text style={styles.email}>{user?.email}</Text>
          <View style={styles.roleBadge}>
            <Ionicons name={user?.role === "artisan" ? "color-palette" : "bag"} size={12} color={COLORS.primary} />
            <Text style={styles.roleText}>{user?.role === "artisan" ? "Atizan" : "Achtè"}</Text>
            {user?.is_verified && (
              <Ionicons name="checkmark-circle" size={14} color={COLORS.success} />
            )}
          </View>
        </View>

        <View style={styles.menu}>
          {items.map((it) => (
            <TouchableOpacity key={it.label} style={styles.menuRow}>
              <View style={styles.menuIcon}>
                <Ionicons name={it.icon as any} size={20} color={COLORS.primary} />
              </View>
              <Text style={styles.menuLabel}>{it.label}</Text>
              <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity testID="logout-btn" style={styles.logout} onPress={onLogout}>
          <Ionicons name="log-out-outline" size={20} color={COLORS.error} />
          <Text style={styles.logoutText}>Dekonekte</Text>
        </TouchableOpacity>

        <View style={styles.footer}>
          <Image source={{ uri: LOGO_URL }} style={{ width: 60, height: 60 }} />
          <Text style={styles.brand}>KREYATISTIK</Text>
          <Text style={styles.version}>Vèsyon 1.0.0 • Atizana Ayisyen</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: { alignItems: "center", padding: 24, gap: 6 },
  avatar: { width: 96, height: 96, borderRadius: 48, backgroundColor: COLORS.primary, alignItems: "center", justifyContent: "center", marginBottom: 8 },
  avatarText: { color: "#fff", fontSize: 32, fontWeight: "800" },
  name: { fontSize: 20, fontWeight: "800", color: COLORS.text },
  email: { fontSize: 13, color: COLORS.textMuted },
  roleBadge: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: "#FFF7EE", paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, marginTop: 6 },
  roleText: { color: COLORS.primary, fontSize: 12, fontWeight: "700" },
  menu: { marginHorizontal: 16, backgroundColor: COLORS.surface, borderRadius: 16, borderWidth: 1, borderColor: COLORS.border, overflow: "hidden" },
  menuRow: { flexDirection: "row", alignItems: "center", padding: 14, gap: 12, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  menuIcon: { width: 36, height: 36, borderRadius: 10, backgroundColor: "#FFF7EE", alignItems: "center", justifyContent: "center" },
  menuLabel: { flex: 1, color: COLORS.text, fontSize: 14, fontWeight: "600" },
  logout: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, marginHorizontal: 16, marginTop: 16, padding: 14, borderRadius: 12, borderWidth: 1, borderColor: COLORS.error + "44" },
  logoutText: { color: COLORS.error, fontWeight: "700", fontSize: 15 },
  footer: { alignItems: "center", padding: 30, gap: 6 },
  brand: { fontWeight: "800", color: COLORS.primary, letterSpacing: 1 },
  version: { fontSize: 11, color: COLORS.textMuted },
});
