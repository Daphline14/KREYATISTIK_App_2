import { useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, Image,
  KeyboardAvoidingView, Platform, ScrollView, Alert,
} from "react-native";
import { useRouter, Link } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { api } from "../src/api";
import { COLORS, LOGO_URL } from "../src/api";
import { useAuth } from "../src/auth";

export default function Login() {
  const router = useRouter();
  const { signIn } = useAuth();
  const [email, setEmail] = useState("buyer@kreyatistik.com");
  const [password, setPassword] = useState("Buyer123!");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const onLogin = async () => {
    setErr(null);
    setLoading(true);
    try {
      const { data } = await api.post("/auth/login", { email, password });
      await signIn(data.token, data.user);
      if (data.user.role === "artisan") router.replace("/(tabs)/dashboard");
      else router.replace("/(tabs)/home");
    } catch (e: any) {
      setErr(e?.response?.data?.detail || "Erè koneksyon");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.logoWrap}>
          <Image source={{ uri: LOGO_URL }} style={styles.logo} />
        </View>
        <Text style={styles.title}>Byenveni!</Text>
        <Text style={styles.subtitle}>Konekte nan kont KREYATISTIK ou</Text>

        <View style={styles.field}>
          <Ionicons name="mail-outline" size={20} color={COLORS.textMuted} />
          <TextInput
            testID="login-email"
            placeholder="Imèl"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            style={styles.input}
            placeholderTextColor={COLORS.textMuted}
          />
        </View>

        <View style={styles.field}>
          <Ionicons name="lock-closed-outline" size={20} color={COLORS.textMuted} />
          <TextInput
            testID="login-password"
            placeholder="Modpas"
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

        <TouchableOpacity onPress={() => Alert.alert("Bliye modpas", "Yon lyen ap voye nan imèl ou.")}>
          <Text style={styles.forgot}>Bliye modpas?</Text>
        </TouchableOpacity>

        <TouchableOpacity testID="login-submit" style={styles.btn} onPress={onLogin} disabled={loading}>
          <Text style={styles.btnText}>{loading ? "Tann..." : "Konekte"}</Text>
        </TouchableOpacity>

        <View style={styles.divider}>
          <View style={styles.line} />
          <Text style={styles.dividerText}>OUBYEN</Text>
          <View style={styles.line} />
        </View>

        <TouchableOpacity style={styles.socialBtn} onPress={() => Alert.alert("Google", "Sou wout — entegrasyon ap vini.")}>
          <Ionicons name="logo-google" size={20} color={COLORS.text} />
          <Text style={styles.socialText}>Kontinye ak Google</Text>
        </TouchableOpacity>

        {Platform.OS === "ios" && (
          <TouchableOpacity style={styles.socialBtn} onPress={() => Alert.alert("Apple", "Sou wout.")}>
            <Ionicons name="logo-apple" size={20} color={COLORS.text} />
            <Text style={styles.socialText}>Kontinye ak Apple</Text>
          </TouchableOpacity>
        )}

        <Link href="/register" asChild>
          <TouchableOpacity testID="go-register">
            <Text style={styles.linkText}>
              Pa gen kont? <Text style={{ color: COLORS.primary, fontWeight: "700" }}>Enskri kounye a</Text>
            </Text>
          </TouchableOpacity>
        </Link>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24, backgroundColor: COLORS.bg, flexGrow: 1, justifyContent: "center" },
  logoWrap: { alignItems: "center", marginBottom: 16 },
  logo: { width: 90, height: 90 },
  title: { fontSize: 28, fontWeight: "800", color: COLORS.text, textAlign: "center" },
  subtitle: { fontSize: 14, color: COLORS.textMuted, textAlign: "center", marginBottom: 28 },
  field: {
    flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: COLORS.surface,
    borderWidth: 1, borderColor: COLORS.border, borderRadius: 14, paddingHorizontal: 14, height: 54, marginBottom: 14,
  },
  input: { flex: 1, fontSize: 15, color: COLORS.text },
  error: { color: COLORS.error, fontSize: 13, marginBottom: 8 },
  forgot: { color: COLORS.secondary, textAlign: "right", marginBottom: 18, fontWeight: "600" },
  btn: {
    backgroundColor: COLORS.primary, borderRadius: 999, paddingVertical: 16, alignItems: "center",
    shadowColor: COLORS.primary, shadowOpacity: 0.25, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 4,
  },
  btnText: { color: "#fff", fontSize: 16, fontWeight: "700", letterSpacing: 0.3 },
  divider: { flexDirection: "row", alignItems: "center", marginVertical: 22 },
  line: { flex: 1, height: 1, backgroundColor: COLORS.border },
  dividerText: { marginHorizontal: 12, color: COLORS.textMuted, fontSize: 12, fontWeight: "600" },
  socialBtn: {
    flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 10,
    backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border,
    borderRadius: 999, paddingVertical: 14, marginBottom: 12,
  },
  socialText: { color: COLORS.text, fontWeight: "600", fontSize: 15 },
  linkText: { textAlign: "center", color: COLORS.textMuted, marginTop: 18 },
});
