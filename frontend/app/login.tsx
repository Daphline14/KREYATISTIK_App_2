import { useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, Image,
  KeyboardAvoidingView, Platform, ScrollView,
} from "react-native";
import { useRouter, Link, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { api, COLORS, LOGO_URL } from "../src/api";
import { useAuth } from "../src/auth";

export default function Login() {
  const router = useRouter();
  const { signIn } = useAuth();
  const { role: roleParam } = useLocalSearchParams<{ role?: string }>();
  const role = (roleParam === "artisan" ? "artisan" : "buyer") as "artisan" | "buyer";
  const [email, setEmail] = useState(role === "artisan" ? "marie@kreyatistik.com" : "buyer@kreyatistik.com");
  const [password, setPassword] = useState(role === "artisan" ? "Marie123!" : "Buyer123!");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const onLogin = async () => {
    setErr(null);
    setLoading(true);
    try {
      const { data } = await api.post("/auth/login", { email, password });
      await signIn(data.token, data.user);
      if (data.user.role === "artisan") router.replace("/dashboard");
      else router.replace("/(tabs)/home");
    } catch (e: any) {
      setErr(e?.response?.data?.detail || "Erè koneksyon");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
          <TouchableOpacity onPress={() => router.back()} style={styles.back}>
            <Ionicons name="chevron-back" size={26} color={COLORS.text} />
          </TouchableOpacity>

          <View style={styles.logoWrap}>
            <Image source={{ uri: LOGO_URL }} style={styles.logo} resizeMode="contain" />
          </View>

          <Text style={styles.title}>KONEKTE AK KONT OU</Text>
          <Text style={styles.role}>{role === "artisan" ? "Atis / Atizan" : "Kliyan"}</Text>

          <View style={styles.form}>
            <Text style={styles.label}>Imèl</Text>
            <View style={styles.field}>
              <TextInput
                testID="login-email"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                style={styles.input}
                placeholderTextColor={COLORS.textMuted}
              />
            </View>

            <Text style={[styles.label, { marginTop: 14 }]}>Modpas</Text>
            <View style={styles.field}>
              <TextInput
                testID="login-password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPw}
                style={styles.input}
                placeholderTextColor={COLORS.textMuted}
              />
              <TouchableOpacity onPress={() => setShowPw(!showPw)}>
                <Ionicons name={showPw ? "eye-off-outline" : "eye-outline"} size={20} color={COLORS.textMuted} />
              </TouchableOpacity>
            </View>

            {err && <Text style={styles.error} testID="login-error">{err}</Text>}

            <TouchableOpacity onPress={() => router.push({ pathname: "/login", params: { role } })}>
              <Text style={styles.forgot}>Modpas ou bliye?</Text>
            </TouchableOpacity>

            <TouchableOpacity testID="login-submit" style={styles.btn} onPress={onLogin} disabled={loading}>
              <Text style={styles.btnText}>{loading ? "Tann..." : "KONEKSYON"}</Text>
            </TouchableOpacity>

            <View style={styles.signupRow}>
              <Text style={styles.signupText}>Ou pa gen Kont? </Text>
              <Link
                href={role === "artisan" ? "/register-artisan" : "/register-buyer"}
                asChild
              >
                <TouchableOpacity testID="go-register">
                  <Text style={styles.signupLink}>Enskri kounye a</Text>
                </TouchableOpacity>
              </Link>
            </View>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Pou jwenn èd, kontakte:</Text>
            <Text style={styles.footerEmail}>contact@kreyatistik.com</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  back: { padding: 16 },
  logoWrap: { alignItems: "center", marginTop: 4, marginBottom: 16 },
  logo: { width: 90, height: 90 },
  title: { fontSize: 19, fontWeight: "900", color: COLORS.text, textAlign: "center", letterSpacing: 1.5 },
  role: { fontSize: 13, color: COLORS.primary, fontWeight: "700", textAlign: "center", marginTop: 4, marginBottom: 22 },
  form: { paddingHorizontal: 28 },
  label: { color: COLORS.secondary, fontSize: 13, fontWeight: "700", marginBottom: 6, marginLeft: 4 },
  field: {
    flexDirection: "row", alignItems: "center", backgroundColor: COLORS.surface,
    borderWidth: 1, borderColor: COLORS.border, borderRadius: 999, paddingHorizontal: 18, height: 50,
  },
  input: { flex: 1, fontSize: 14, color: COLORS.text },
  error: { color: COLORS.error, fontSize: 13, marginTop: 8 },
  forgot: { color: COLORS.secondary, textAlign: "center", marginTop: 14, fontSize: 12, textDecorationLine: "underline" },
  btn: {
    backgroundColor: COLORS.primary, borderRadius: 999, paddingVertical: 16, alignItems: "center",
    marginTop: 22,
    borderWidth: 2, borderColor: COLORS.secondaryDark,
    shadowColor: COLORS.secondary, shadowOpacity: 0.3, shadowRadius: 6, shadowOffset: { width: 0, height: 4 }, elevation: 4,
  },
  btnText: { color: "#fff", fontSize: 15, fontWeight: "900", letterSpacing: 2 },
  signupRow: { flexDirection: "row", justifyContent: "center", marginTop: 22 },
  signupText: { color: COLORS.textMuted, fontSize: 13 },
  signupLink: { color: COLORS.primary, fontSize: 13, fontWeight: "800" },
  footer: { alignItems: "center", marginTop: 30, paddingBottom: 20 },
  footerText: { color: COLORS.textMuted, fontSize: 11 },
  footerEmail: { color: COLORS.primary, fontSize: 12, fontWeight: "700", marginTop: 2 },
});
