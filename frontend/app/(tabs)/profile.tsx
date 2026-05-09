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
    { icon: "heart", color: "#E74C3C", label: "Favori", route: null },
    { icon: "ticket", color: COLORS.primary, label: "Koupon", route: null },
    { icon: "time", color: COLORS.secondary, label: "Istorik", route: null },
    { icon: "cash", color: COLORS.success, label: "Acha", route: null },
    { icon: "location", color: "#3498DB", label: "Lye livrezon", route: null },
    { icon: "sparkles", color: COLORS.primary, label: "Atis Nimerik IA", route: "/atis" },
    { icon: "settings", color: COLORS.textMuted, label: "Paramèt & Lang", route: "/settings" },
  ];

  if (user?.role === "artisan") {
    items.unshift(
      { icon: "stats-chart", color: COLORS.primary, label: "Tablo Bò", route: "/dashboard" },
      { icon: "cube", color: COLORS.secondary, label: "Pwodwi Mwen", route: "/my-products" },
    );
  }

  const onLogout = async () => {
    await signOut();
    router.replace("/welcome");
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.bg }} edges={["top"]}>
      <ScrollView>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={26} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.title}>My Kreyatistik</Text>
          <View style={{ flexDirection: "row", gap: 14 }}>
            <Ionicons name="notifications-outline" size={22} color={COLORS.text} />
            <Ionicons name="people-outline" size={22} color={COLORS.text} />
          </View>
        </View>

        <View style={styles.profileCard}>
          <Image source={{ uri: LOGO_URL }} style={styles.miniLogo} />
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user?.first_name?.[0]}{user?.last_name?.[0]}</Text>
          </View>
          <Text style={styles.name}>{user?.first_name?.toUpperCase()} {user?.last_name?.toUpperCase()}</Text>
          <Text style={styles.role}>{user?.role === "artisan" ? "Atis / Atizan" : "Kliyan"}</Text>
          <View style={styles.roleBadge}>
            {user?.is_verified && <Ionicons name="checkmark-circle" size={14} color={COLORS.success} />}
            <Text style={styles.email}>{user?.email}</Text>
          </View>
        </View>

        <Text style={styles.section}>Fonksyonalite</Text>
        <View style={styles.menu}>
          {items.map((it) => (
            <TouchableOpacity
              key={it.label}
              testID={`menu-${it.label}`}
              style={styles.menuRow}
              onPress={() => it.route && router.push(it.route as any)}
            >
              <View style={[styles.menuIcon, { backgroundColor: it.color + "22" }]}>
                <Ionicons name={it.icon as any} size={20} color={it.color} />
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

        <View style={{ alignItems: "center", padding: 20 }}>
          <Text style={styles.brand}>KREYATISTIK</Text>
          <Text style={styles.version}>v1.5.0 · Atizana Ayisyen</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 14 },
  title: { fontSize: 18, fontWeight: "900", color: COLORS.text },
  profileCard: { alignItems: "center", padding: 20, gap: 4 },
  miniLogo: { width: 50, height: 50, borderRadius: 25, position: "absolute", top: 12, right: 16 },
  avatar: { width: 92, height: 92, borderRadius: 46, backgroundColor: COLORS.primary, alignItems: "center", justifyContent: "center", marginBottom: 8, borderWidth: 4, borderColor: COLORS.bgAlt },
  avatarText: { color: "#fff", fontSize: 30, fontWeight: "900" },
  name: { fontSize: 16, fontWeight: "900", color: COLORS.text, letterSpacing: 1 },
  role: { fontSize: 12, color: COLORS.primary, fontWeight: "700" },
  roleBadge: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 6 },
  email: { fontSize: 12, color: COLORS.textMuted },
  section: { fontSize: 13, color: COLORS.secondary, fontWeight: "900", marginHorizontal: 16, marginTop: 14, marginBottom: 8, letterSpacing: 1 },
  menu: { marginHorizontal: 16, backgroundColor: COLORS.surface, borderRadius: 14, borderWidth: 1, borderColor: COLORS.border, overflow: "hidden" },
  menuRow: { flexDirection: "row", alignItems: "center", padding: 12, gap: 12, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  menuIcon: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  menuLabel: { flex: 1, color: COLORS.text, fontSize: 14, fontWeight: "600" },
  logout: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, marginHorizontal: 16, marginTop: 14, padding: 14, borderRadius: 999, borderWidth: 1, borderColor: COLORS.error + "55" },
  logoutText: { color: COLORS.error, fontWeight: "700" },
  brand: { color: COLORS.primary, fontWeight: "900", letterSpacing: 2 },
  version: { color: COLORS.textMuted, fontSize: 11, marginTop: 4 },
});
