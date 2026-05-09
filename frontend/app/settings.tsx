import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useAuth } from "../src/auth";
import { COLORS, type Lang } from "../src/api";

const LANGS: { code: Lang; label: string; flag: string }[] = [
  { code: "ht", label: "Kreyòl Ayisyen", flag: "🇭🇹" },
  { code: "fr", label: "Français", flag: "🇫🇷" },
  { code: "en", label: "English", flag: "🇬🇧" },
];

export default function Settings() {
  const router = useRouter();
  const { lang, setLanguage } = useAuth();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.bg }} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}><Ionicons name="chevron-back" size={26} color={COLORS.text} /></TouchableOpacity>
        <Text style={styles.title}>Paramèt</Text>
        <View style={{ width: 26 }} />
      </View>

      <ScrollView contentContainerStyle={{ padding: 14 }}>
        <Text style={styles.section}>Lang / Langue / Language</Text>
        <View style={styles.card}>
          {LANGS.map((l) => (
            <TouchableOpacity
              key={l.code}
              style={[styles.langRow, lang === l.code && { backgroundColor: COLORS.bgAlt }]}
              onPress={() => setLanguage(l.code)}
              testID={`lang-${l.code}`}
            >
              <Text style={styles.flag}>{l.flag}</Text>
              <Text style={styles.langLabel}>{l.label}</Text>
              {lang === l.code && <Ionicons name="checkmark-circle" size={22} color={COLORS.primary} />}
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.section}>Notifikasyon</Text>
        <View style={styles.card}>
          <View style={styles.settingRow}>
            <Ionicons name="notifications-outline" size={20} color={COLORS.primary} />
            <Text style={styles.settingLabel}>Notifikasyon push</Text>
            <View style={styles.toggle}><View style={styles.toggleOn} /></View>
          </View>
          <View style={styles.settingRow}>
            <Ionicons name="mail-outline" size={20} color={COLORS.primary} />
            <Text style={styles.settingLabel}>Imèl maketing</Text>
            <View style={styles.toggle}><View style={styles.toggleOff} /></View>
          </View>
        </View>

        <Text style={styles.section}>Konpèt</Text>
        <View style={styles.card}>
          <TouchableOpacity style={styles.linkRow}>
            <Ionicons name="shield-checkmark-outline" size={20} color={COLORS.secondary} />
            <Text style={styles.linkLabel}>Sekirite & Vi prive</Text>
            <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.linkRow}>
            <Ionicons name="help-circle-outline" size={20} color={COLORS.secondary} />
            <Text style={styles.linkLabel}>Èd & Sipò</Text>
            <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.linkRow}>
            <Ionicons name="information-circle-outline" size={20} color={COLORS.secondary} />
            <Text style={styles.linkLabel}>Apwopo KREYATISTIK</Text>
            <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 14, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  title: { fontSize: 18, fontWeight: "900", color: COLORS.text },
  section: { fontSize: 13, fontWeight: "900", color: COLORS.secondary, letterSpacing: 1, marginTop: 14, marginBottom: 8 },
  card: { backgroundColor: COLORS.surface, borderRadius: 14, borderWidth: 1, borderColor: COLORS.border, overflow: "hidden" },
  langRow: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  flag: { fontSize: 22 },
  langLabel: { flex: 1, fontWeight: "700", color: COLORS.text },
  settingRow: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  settingLabel: { flex: 1, color: COLORS.text, fontSize: 14 },
  toggle: { width: 40, height: 22, borderRadius: 11, backgroundColor: COLORS.bgAlt, padding: 2 },
  toggleOn: { width: 18, height: 18, borderRadius: 9, backgroundColor: COLORS.primary, alignSelf: "flex-end" },
  toggleOff: { width: 18, height: 18, borderRadius: 9, backgroundColor: COLORS.textMuted, alignSelf: "flex-start" },
  linkRow: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  linkLabel: { flex: 1, color: COLORS.text, fontSize: 14 },
});
