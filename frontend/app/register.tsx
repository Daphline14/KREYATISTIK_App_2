import { useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView,
  KeyboardAvoidingView, Platform,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { api, COLORS } from "../src/api";
import { useAuth } from "../src/auth";

const CATEGORIES = ["Penti", "Eskilti", "Tekstil", "Bijou", "Seramik", "Lòt"];

export default function Register() {
  const router = useRouter();
  const { signIn } = useAuth();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const [form, setForm] = useState({
    first_name: "", last_name: "", email: "", phone: "+509",
    password: "", confirm: "", terms: false,
    role: "buyer" as "buyer" | "artisan",
    shop_name: "", craft_category: "Penti", city: "", shop_description: "",
  });

  const update = (k: string, v: any) => setForm((f) => ({ ...f, [k]: v }));

  const pwStrength = () => {
    const p = form.password;
    let s = 0;
    if (p.length >= 8) s++;
    if (/[A-Z]/.test(p)) s++;
    if (/[0-9]/.test(p)) s++;
    if (/[^A-Za-z0-9]/.test(p)) s++;
    return s; // 0-4
  };

  const validateStep1 = () => {
    if (!form.first_name || !form.last_name) return "Antre non w";
    if (!/\S+@\S+\.\S+/.test(form.email)) return "Imèl la pa valid";
    if (form.phone.length < 8) return "Telefòn pa valid";
    if (form.password.length < 8) return "Modpas dwe gen 8 karaktè minimum";
    if (form.password !== form.confirm) return "Modpas yo pa menm";
    if (!form.terms) return "Aksepte kondisyon yo pou kontinye";
    return null;
  };

  const validateStep2 = () => {
    if (form.role === "artisan") {
      if (!form.shop_name) return "Bay non boutik la";
      if (!form.city) return "Bay vil ou";
    }
    return null;
  };

  const submit = async () => {
    setErr(null);
    setLoading(true);
    try {
      const { data } = await api.post("/auth/register", {
        first_name: form.first_name,
        last_name: form.last_name,
        email: form.email.toLowerCase(),
        phone: form.phone,
        password: form.password,
        role: form.role,
        shop_name: form.shop_name || undefined,
        craft_category: form.craft_category || undefined,
        city: form.city || undefined,
        shop_description: form.shop_description || undefined,
      });
      await signIn(data.token, data.user);
      router.replace({ pathname: "/otp", params: { email: form.email, dev: data.otp_dev } });
    } catch (e: any) {
      setErr(e?.response?.data?.detail || "Erè enskripsyon");
    } finally {
      setLoading(false);
    }
  };

  const next = () => {
    setErr(null);
    if (step === 1) {
      const e = validateStep1();
      if (e) return setErr(e);
      setStep(2);
    } else if (step === 2) {
      const e = validateStep2();
      if (e) return setErr(e);
      submit();
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <TouchableOpacity onPress={() => (step > 1 ? setStep(step - 1) : router.back())} style={styles.back}>
          <Ionicons name="chevron-back" size={26} color={COLORS.text} />
        </TouchableOpacity>

        <View style={styles.progress}>
          {[1, 2, 3].map((s) => (
            <View key={s} style={[styles.dot, step >= s && { backgroundColor: COLORS.primary, width: 32 }]} />
          ))}
        </View>

        <Text style={styles.title}>Etap {step}/3</Text>
        <Text style={styles.subtitle}>
          {step === 1 ? "Pwofil de baz" : step === 2 ? "Tip kont ou" : "Verifikasyon"}
        </Text>

        {step === 1 && (
          <View>
            <View style={styles.row}>
              <View style={[styles.field, { flex: 1 }]}>
                <TextInput placeholder="Prenon" style={styles.input} value={form.first_name}
                  onChangeText={(v) => update("first_name", v)} placeholderTextColor={COLORS.textMuted} />
              </View>
              <View style={[styles.field, { flex: 1 }]}>
                <TextInput placeholder="Non" style={styles.input} value={form.last_name}
                  onChangeText={(v) => update("last_name", v)} placeholderTextColor={COLORS.textMuted} />
              </View>
            </View>
            <View style={styles.field}>
              <Ionicons name="mail-outline" size={20} color={COLORS.textMuted} />
              <TextInput placeholder="Imèl" style={styles.input} value={form.email}
                onChangeText={(v) => update("email", v)} keyboardType="email-address" autoCapitalize="none"
                placeholderTextColor={COLORS.textMuted} />
            </View>
            <View style={styles.field}>
              <Ionicons name="call-outline" size={20} color={COLORS.textMuted} />
              <TextInput placeholder="Telefòn (+509...)" style={styles.input} value={form.phone}
                onChangeText={(v) => update("phone", v)} keyboardType="phone-pad"
                placeholderTextColor={COLORS.textMuted} />
            </View>
            <View style={styles.field}>
              <Ionicons name="lock-closed-outline" size={20} color={COLORS.textMuted} />
              <TextInput placeholder="Modpas" style={styles.input} value={form.password} secureTextEntry
                onChangeText={(v) => update("password", v)} placeholderTextColor={COLORS.textMuted} />
            </View>
            {form.password.length > 0 && (
              <View style={styles.strength}>
                {[0, 1, 2, 3].map((i) => (
                  <View
                    key={i}
                    style={[
                      styles.strengthBar,
                      { backgroundColor: i < pwStrength() ? (pwStrength() < 3 ? "#F59E0B" : COLORS.success) : COLORS.border },
                    ]}
                  />
                ))}
              </View>
            )}
            <View style={styles.field}>
              <Ionicons name="lock-closed-outline" size={20} color={COLORS.textMuted} />
              <TextInput placeholder="Konfime modpas" style={styles.input} value={form.confirm} secureTextEntry
                onChangeText={(v) => update("confirm", v)} placeholderTextColor={COLORS.textMuted} />
            </View>
            <TouchableOpacity style={styles.checkRow} onPress={() => update("terms", !form.terms)}>
              <View style={[styles.checkbox, form.terms && { backgroundColor: COLORS.primary, borderColor: COLORS.primary }]}>
                {form.terms && <Ionicons name="checkmark" size={14} color="#fff" />}
              </View>
              <Text style={styles.checkText}>Mwen aksepte Kondisyon Jeneral yo</Text>
            </TouchableOpacity>
          </View>
        )}

        {step === 2 && (
          <View>
            <View style={styles.roleRow}>
              {(["buyer", "artisan"] as const).map((r) => (
                <TouchableOpacity
                  key={r}
                  style={[styles.roleCard, form.role === r && styles.roleCardActive]}
                  onPress={() => update("role", r)}
                >
                  <Ionicons name={r === "buyer" ? "bag-outline" : "color-palette-outline"}
                    size={32} color={form.role === r ? COLORS.primary : COLORS.textMuted} />
                  <Text style={[styles.roleTitle, form.role === r && { color: COLORS.primary }]}>
                    {r === "buyer" ? "Mwen se Achtè" : "Mwen se Atizan"}
                  </Text>
                  <Text style={styles.roleDesc}>
                    {r === "buyer" ? "Achte pwodwi ayisyen" : "Vann kreyasyon mwen"}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {form.role === "artisan" && (
              <View>
                <View style={styles.field}>
                  <Ionicons name="storefront-outline" size={20} color={COLORS.textMuted} />
                  <TextInput placeholder="Non boutik la" style={styles.input}
                    value={form.shop_name} onChangeText={(v) => update("shop_name", v)}
                    placeholderTextColor={COLORS.textMuted} />
                </View>
                <Text style={styles.label}>Kategori atizana</Text>
                <View style={styles.chips}>
                  {CATEGORIES.map((c) => (
                    <TouchableOpacity key={c}
                      style={[styles.chip, form.craft_category === c && { backgroundColor: COLORS.primary, borderColor: COLORS.primary }]}
                      onPress={() => update("craft_category", c)}>
                      <Text style={[styles.chipText, form.craft_category === c && { color: "#fff" }]}>{c}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
                <View style={styles.field}>
                  <Ionicons name="location-outline" size={20} color={COLORS.textMuted} />
                  <TextInput placeholder="Vil/Depatman" style={styles.input}
                    value={form.city} onChangeText={(v) => update("city", v)}
                    placeholderTextColor={COLORS.textMuted} />
                </View>
                <View style={[styles.field, { alignItems: "flex-start", height: 100 }]}>
                  <TextInput placeholder="Deskripsyon kout boutik la (200 max)" style={[styles.input, { height: 90 }]}
                    multiline maxLength={200}
                    value={form.shop_description} onChangeText={(v) => update("shop_description", v)}
                    placeholderTextColor={COLORS.textMuted} />
                </View>
              </View>
            )}
          </View>
        )}

        {err && <Text style={styles.error} testID="register-error">{err}</Text>}

        <TouchableOpacity testID="register-next" style={styles.btn} onPress={next} disabled={loading}>
          <Text style={styles.btnText}>{loading ? "Tann..." : step < 2 ? "Kontinye" : "Kreye Kont"}</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24, backgroundColor: COLORS.bg, flexGrow: 1, paddingTop: 56 },
  back: { position: "absolute", top: 50, left: 16, zIndex: 5 },
  progress: { flexDirection: "row", justifyContent: "center", gap: 8, marginBottom: 24 },
  dot: { width: 12, height: 6, borderRadius: 4, backgroundColor: COLORS.border },
  title: { fontSize: 24, fontWeight: "800", color: COLORS.text, textAlign: "center" },
  subtitle: { fontSize: 14, color: COLORS.textMuted, textAlign: "center", marginBottom: 24 },
  row: { flexDirection: "row", gap: 10 },
  field: {
    flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: COLORS.surface,
    borderWidth: 1, borderColor: COLORS.border, borderRadius: 14, paddingHorizontal: 14, minHeight: 54, marginBottom: 12,
  },
  input: { flex: 1, fontSize: 15, color: COLORS.text },
  error: { color: COLORS.error, fontSize: 13, marginBottom: 8, textAlign: "center" },
  strength: { flexDirection: "row", gap: 4, marginBottom: 12, paddingHorizontal: 4 },
  strengthBar: { flex: 1, height: 4, borderRadius: 2 },
  checkRow: { flexDirection: "row", alignItems: "center", gap: 10, marginVertical: 12 },
  checkbox: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: COLORS.border, alignItems: "center", justifyContent: "center" },
  checkText: { color: COLORS.text, fontSize: 14 },
  btn: { backgroundColor: COLORS.primary, borderRadius: 999, paddingVertical: 16, alignItems: "center", marginTop: 12 },
  btnText: { color: "#fff", fontSize: 16, fontWeight: "700" },
  roleRow: { flexDirection: "row", gap: 12, marginBottom: 18 },
  roleCard: { flex: 1, backgroundColor: COLORS.surface, borderWidth: 2, borderColor: COLORS.border, borderRadius: 16, padding: 16, alignItems: "center", gap: 8 },
  roleCardActive: { borderColor: COLORS.primary, backgroundColor: "#FFF7EE" },
  roleTitle: { fontWeight: "700", color: COLORS.text, fontSize: 14, marginTop: 4 },
  roleDesc: { fontSize: 11, color: COLORS.textMuted, textAlign: "center" },
  label: { color: COLORS.textMuted, fontSize: 12, fontWeight: "600", marginBottom: 8, marginTop: 4 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 12 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surface },
  chipText: { color: COLORS.text, fontSize: 13 },
});
