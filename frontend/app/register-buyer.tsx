import { useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView,
  KeyboardAvoidingView, Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { api, COLORS } from "../src/api";
import { useAuth } from "../src/auth";

export default function RegisterBuyer() {
  const router = useRouter();
  const { signIn } = useAuth();
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [f, setF] = useState({
    first_name: "", last_name: "", email: "", phone: "+509", password: "", confirm: "",
  });
  const upd = (k: string, v: string) => setF((p) => ({ ...p, [k]: v }));

  const submit = async () => {
    setErr(null);
    if (!f.first_name || !f.last_name) return setErr("Antre non w");
    if (!/\S+@\S+\.\S+/.test(f.email)) return setErr("Imèl la pa valid");
    if (f.password.length < 8) return setErr("Modpas dwe 8+ karaktè");
    if (f.password !== f.confirm) return setErr("Modpas yo pa menm");
    setLoading(true);
    try {
      const { data } = await api.post("/auth/register", {
        first_name: f.first_name, last_name: f.last_name, email: f.email.toLowerCase(),
        phone: f.phone, password: f.password, role: "buyer",
      });
      await signIn(data.token, data.user);
      router.replace({ pathname: "/otp", params: { email: f.email, dev: data.otp_dev } });
    } catch (e: any) {
      setErr(e?.response?.data?.detail || "Erè");
    } finally { setLoading(false); }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <ScrollView keyboardShouldPersistTaps="handled">
          <TouchableOpacity onPress={() => router.back()} style={styles.back}>
            <Ionicons name="chevron-back" size={26} color={COLORS.text} />
          </TouchableOpacity>

          <View style={styles.intro}>
            <View style={styles.celebRow}>
              <Ionicons name="sparkles" size={22} color={COLORS.primary} />
              <Text style={styles.introTitle}>Byenveni Chè Kliyan</Text>
            </View>
            <Text style={styles.introText}>
              Misyon nou se mete w an valè kòm kliyan, fasilite aksè ou ak atizana lokal,
              epi garanti ou jwenn pwodwi ki gen bon kalite ak pri konpetitif.
            </Text>
          </View>

          <View style={styles.miniCard}>
            <Ionicons name="reader-outline" size={22} color={COLORS.secondary} />
            <Text style={styles.miniText}>
              Soti nan chwa pwodwi rive nan livrezon, nou optimize chak etap pou ou santi w
              alèz, enfòme, e satisfè.
            </Text>
          </View>

          <View style={styles.miniCard}>
            <Ionicons name="shield-checkmark-outline" size={22} color={COLORS.success} />
            <Text style={styles.miniText}>
              Angajman nou: ofri w yon espas sekirize ak abondan, kote ou ka achte ak konfyans
              epi sipòte atizan ki merite.
            </Text>
          </View>

          <Text style={styles.section}>I. Enfòmasyon Pèsonèl</Text>
          <View style={styles.row}>
            <View style={[styles.field, { flex: 1 }]}>
              <TextInput placeholder="Prenon" style={styles.input} value={f.first_name}
                onChangeText={(v) => upd("first_name", v)} placeholderTextColor={COLORS.textMuted} />
            </View>
            <View style={[styles.field, { flex: 1 }]}>
              <TextInput placeholder="Non" style={styles.input} value={f.last_name}
                onChangeText={(v) => upd("last_name", v)} placeholderTextColor={COLORS.textMuted} />
            </View>
          </View>
          <View style={styles.field}>
            <Ionicons name="mail-outline" size={18} color={COLORS.textMuted} />
            <TextInput placeholder="Imèl" style={styles.input} value={f.email}
              onChangeText={(v) => upd("email", v)} keyboardType="email-address" autoCapitalize="none"
              placeholderTextColor={COLORS.textMuted} />
          </View>
          <View style={styles.field}>
            <Ionicons name="call-outline" size={18} color={COLORS.textMuted} />
            <TextInput placeholder="Telefòn" style={styles.input} value={f.phone}
              onChangeText={(v) => upd("phone", v)} keyboardType="phone-pad"
              placeholderTextColor={COLORS.textMuted} />
          </View>
          <View style={styles.field}>
            <Ionicons name="lock-closed-outline" size={18} color={COLORS.textMuted} />
            <TextInput placeholder="Kreve modpas" style={styles.input} value={f.password} secureTextEntry
              onChangeText={(v) => upd("password", v)} placeholderTextColor={COLORS.textMuted} />
          </View>
          <View style={styles.field}>
            <Ionicons name="lock-closed-outline" size={18} color={COLORS.textMuted} />
            <TextInput placeholder="Konfimasyon modpas" style={styles.input} value={f.confirm} secureTextEntry
              onChangeText={(v) => upd("confirm", v)} placeholderTextColor={COLORS.textMuted} />
          </View>

          {err && <Text style={styles.error}>{err}</Text>}

          <TouchableOpacity testID="register-submit" style={styles.btn} onPress={submit} disabled={loading}>
            <Text style={styles.btnText}>{loading ? "Tann..." : "KONEKTE"}</Text>
          </TouchableOpacity>

          <View style={{ height: 30 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  back: { padding: 16 },
  intro: {
    marginHorizontal: 16, padding: 16, backgroundColor: COLORS.bgAlt, borderRadius: 18,
    borderWidth: 1, borderColor: COLORS.primary + "40",
  },
  celebRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 8 },
  introTitle: { fontSize: 18, fontWeight: "900", color: COLORS.text },
  introText: { color: COLORS.textMuted, fontSize: 13, lineHeight: 19 },
  miniCard: {
    flexDirection: "row", gap: 10, alignItems: "flex-start",
    marginHorizontal: 16, marginTop: 10, padding: 12,
    backgroundColor: COLORS.surface, borderRadius: 12, borderWidth: 1, borderColor: COLORS.border,
  },
  miniText: { flex: 1, color: COLORS.textMuted, fontSize: 12, lineHeight: 17 },
  section: { fontSize: 15, fontWeight: "900", color: COLORS.secondary, marginHorizontal: 16, marginTop: 22, marginBottom: 10 },
  row: { flexDirection: "row", gap: 8, marginHorizontal: 16 },
  field: {
    flexDirection: "row", alignItems: "center", gap: 8,
    backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, borderRadius: 999,
    paddingHorizontal: 16, height: 48, marginHorizontal: 16, marginBottom: 10,
  },
  input: { flex: 1, fontSize: 14, color: COLORS.text },
  error: { color: COLORS.error, marginHorizontal: 16, marginTop: 6, textAlign: "center" },
  btn: {
    marginHorizontal: 16, marginTop: 16, backgroundColor: COLORS.primary, paddingVertical: 16,
    borderRadius: 999, alignItems: "center", borderWidth: 2, borderColor: COLORS.secondaryDark,
  },
  btnText: { color: "#fff", fontWeight: "900", letterSpacing: 2 },
});
