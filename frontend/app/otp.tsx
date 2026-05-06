import { useEffect, useRef, useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { api, COLORS } from "../src/api";
import { useAuth } from "../src/auth";

export default function Otp() {
  const { email, dev } = useLocalSearchParams<{ email: string; dev?: string }>();
  const router = useRouter();
  const { user, refresh } = useAuth();
  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const refs = useRef<(TextInput | null)[]>([]);
  const [count, setCount] = useState(60);
  const [err, setErr] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(dev ? `Kòd dev: ${dev}` : null);

  useEffect(() => {
    if (count <= 0) return;
    const t = setTimeout(() => setCount((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [count]);

  const onChange = (v: string, i: number) => {
    const c = [...code];
    c[i] = v.slice(-1);
    setCode(c);
    if (v && i < 5) refs.current[i + 1]?.focus();
  };

  const verify = async () => {
    setErr(null);
    try {
      await api.post("/auth/verify-otp", { email, code: code.join("") });
      await refresh();
      Alert.alert("Siksè", "Kont ou verifye!", [
        { text: "OK", onPress: () => router.replace(user?.role === "artisan" ? "/(tabs)/dashboard" : "/(tabs)/home") },
      ]);
    } catch (e: any) {
      setErr(e?.response?.data?.detail || "Erè");
    }
  };

  const resend = async () => {
    try {
      const { data } = await api.post("/auth/resend-otp", { email });
      setCount(60);
      setInfo(`Yon nouvo kòd voye${data.otp_dev ? " (dev: " + data.otp_dev + ")" : ""}`);
    } catch {}
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => router.back()} style={styles.back}>
        <Ionicons name="chevron-back" size={26} color={COLORS.text} />
      </TouchableOpacity>

      <View style={styles.iconWrap}>
        <Ionicons name="shield-checkmark" size={40} color={COLORS.primary} />
      </View>

      <Text style={styles.title}>Verifye Kont ou</Text>
      <Text style={styles.subtitle}>Antre kòd 6 chif ki voye sou {email}</Text>

      <View style={styles.codeRow}>
        {code.map((c, i) => (
          <TextInput
            key={i}
            ref={(r) => { refs.current[i] = r; }}
            value={c}
            onChangeText={(v) => onChange(v, i)}
            keyboardType="number-pad"
            maxLength={1}
            style={[styles.codeBox, c && { borderColor: COLORS.primary }]}
            testID={`otp-${i}`}
          />
        ))}
      </View>

      {err && <Text style={styles.error}>{err}</Text>}
      {info && <Text style={styles.info}>{info}</Text>}

      <TouchableOpacity testID="otp-verify" style={styles.btn} onPress={verify}>
        <Text style={styles.btnText}>Verifye</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={resend} disabled={count > 0}>
        <Text style={[styles.resend, count > 0 && { color: COLORS.textMuted }]}>
          {count > 0 ? `Voye ankò nan ${count}s` : "Voye kòd la ankò"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, padding: 24, paddingTop: 80, alignItems: "center" },
  back: { position: "absolute", top: 50, left: 16 },
  iconWrap: { width: 80, height: 80, borderRadius: 40, backgroundColor: "#FFF7EE", alignItems: "center", justifyContent: "center", marginBottom: 18 },
  title: { fontSize: 24, fontWeight: "800", color: COLORS.text, marginBottom: 6 },
  subtitle: { fontSize: 14, color: COLORS.textMuted, textAlign: "center", marginBottom: 32 },
  codeRow: { flexDirection: "row", gap: 8, marginBottom: 18 },
  codeBox: {
    width: 46, height: 56, borderRadius: 12, borderWidth: 2, borderColor: COLORS.border,
    backgroundColor: COLORS.surface, textAlign: "center", fontSize: 22, fontWeight: "700", color: COLORS.text,
  },
  error: { color: COLORS.error, marginBottom: 8 },
  info: { color: COLORS.textMuted, fontSize: 12, marginBottom: 8 },
  btn: { backgroundColor: COLORS.primary, borderRadius: 999, paddingVertical: 16, paddingHorizontal: 60, marginTop: 8 },
  btnText: { color: "#fff", fontSize: 16, fontWeight: "700" },
  resend: { color: COLORS.primary, fontWeight: "600", marginTop: 18 },
});
