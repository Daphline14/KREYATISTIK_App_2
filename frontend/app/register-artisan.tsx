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

const CATEGORIES = ["Penti", "Eskilti", "Valiz/Sandal", "Rad/Bijou", "Seramik", "Enstriman", "Lòt"];

export default function RegisterArtisan() {
  const router = useRouter();
  const { signIn } = useAuth();
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [f, setF] = useState({
    full_name: "", email: "", phone: "+509", bio: "",
    shop_name: "", address: "", category: "Penti",
    password: "", confirm: "",
  });
  const upd = (k: string, v: string) => setF((p) => ({ ...p, [k]: v }));

  const submit = async () => {
    setErr(null);
    const parts = f.full_name.trim().split(" ");
    if (parts.length < 2) return setErr("Antre non konplè (prenon + non)");
    if (!/\S+@\S+\.\S+/.test(f.email)) return setErr("Imèl la pa valid");
    if (!f.shop_name) return setErr("Bay non boutik la");
    if (f.password.length < 8) return setErr("Modpas dwe 8+ karaktè");
    if (f.password !== f.confirm) return setErr("Modpas yo pa menm");
    setLoading(true);
    try {
      const { data } = await api.post("/auth/register", {
        first_name: parts[0],
        last_name: parts.slice(1).join(" "),
        email: f.email.toLowerCase(),
        phone: f.phone,
        password: f.password,
        role: "artisan",
        shop_name: f.shop_name,
        craft_category: f.category,
        city: f.address,
        shop_description: f.bio,
      });
      await signIn(data.token, data.user);
      router.replace({ pathname: "/otp", params: { email: f.email, dev: data.otp_dev } });
    } catch (e: any) {
      setErr(e?.response?.data?.detail || "Erè");
    } finally { setLoading(false); }
  };

  const Section = ({ num, title, children }: any) => (
    <View>
      <Text style={styles.section}>{num}. {title}</Text>
      {children}
    </View>
  );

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
              <Text style={styles.introTitle}>Byenveni Chè Atizan</Text>
            </View>
            <Text style={styles.introText}>
              Pou entegre w totalman nan sistèm nan, ranpli enfòmasyon yo. Platfòm KREYATISTIK
              la pèmèt ou vann pwodwi w yo bay kliyan ayisyen ak diaspora a.
            </Text>
          </View>

          <Section num="1" title="Enfòmasyon Pèsonèl">
            <View style={styles.field}>
              <TextInput placeholder="Non konplè" style={styles.input} value={f.full_name}
                onChangeText={(v) => upd("full_name", v)} placeholderTextColor={COLORS.textMuted} />
            </View>
            <View style={styles.field}>
              <TextInput placeholder="Imèl" style={styles.input} value={f.email}
                onChangeText={(v) => upd("email", v)} keyboardType="email-address" autoCapitalize="none"
                placeholderTextColor={COLORS.textMuted} />
            </View>
            <View style={styles.field}>
              <TextInput placeholder="Telefòn" style={styles.input} value={f.phone}
                onChangeText={(v) => upd("phone", v)} keyboardType="phone-pad"
                placeholderTextColor={COLORS.textMuted} />
            </View>
            <View style={[styles.field, { height: 90, alignItems: "flex-start", paddingTop: 12 }]}>
              <TextInput placeholder="Prezante tèt ou nan 150 mo" style={[styles.input, { height: 70 }]}
                multiline maxLength={150} value={f.bio}
                onChangeText={(v) => upd("bio", v)} placeholderTextColor={COLORS.textMuted} />
            </View>
          </Section>

          <Section num="2" title="Enfòmasyon Atelye / Biznis">
            <View style={styles.field}>
              <TextInput placeholder="Non atelye oswa mak" style={styles.input} value={f.shop_name}
                onChangeText={(v) => upd("shop_name", v)} placeholderTextColor={COLORS.textMuted} />
            </View>
            <View style={styles.field}>
              <TextInput placeholder="Adrès Biznis (Atelye)" style={styles.input} value={f.address}
                onChangeText={(v) => upd("address", v)} placeholderTextColor={COLORS.textMuted} />
            </View>
            <Text style={styles.miniLabel}>Kategori pwodwi</Text>
            <View style={styles.chips}>
              {CATEGORIES.map((c) => (
                <TouchableOpacity key={c}
                  style={[styles.chip, f.category === c && styles.chipActive]}
                  onPress={() => upd("category", c)}>
                  <Text style={[styles.chipText, f.category === c && { color: "#fff" }]}>{c}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </Section>

          <Section num="3" title="Dokiman Verifikasyon">
            <Text style={styles.note}>📎 Ou ka ajoute kat idantite, foto atelye, oswa lisans pita nan pwofil ou.</Text>
          </Section>

          <Section num="4" title="Sekirite ak Aksè">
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
          </Section>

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
  intro: { marginHorizontal: 16, padding: 16, backgroundColor: COLORS.bgAlt, borderRadius: 18, borderWidth: 1, borderColor: COLORS.primary + "40" },
  celebRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 8 },
  introTitle: { fontSize: 18, fontWeight: "900", color: COLORS.text },
  introText: { color: COLORS.textMuted, fontSize: 13, lineHeight: 19 },
  section: { fontSize: 15, fontWeight: "900", color: COLORS.secondary, marginHorizontal: 16, marginTop: 22, marginBottom: 10 },
  field: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, borderRadius: 999, paddingHorizontal: 16, minHeight: 48, marginHorizontal: 16, marginBottom: 10 },
  input: { flex: 1, fontSize: 14, color: COLORS.text },
  miniLabel: { fontSize: 12, color: COLORS.textMuted, marginHorizontal: 16, marginBottom: 8 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginHorizontal: 16, marginBottom: 6 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surface },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { color: COLORS.text, fontSize: 12 },
  note: { color: COLORS.textMuted, fontSize: 12, marginHorizontal: 16, fontStyle: "italic" },
  error: { color: COLORS.error, marginHorizontal: 16, marginTop: 6, textAlign: "center" },
  btn: { marginHorizontal: 16, marginTop: 16, backgroundColor: COLORS.primary, paddingVertical: 16, borderRadius: 999, alignItems: "center", borderWidth: 2, borderColor: COLORS.secondaryDark },
  btnText: { color: "#fff", fontWeight: "900", letterSpacing: 2 },
});
