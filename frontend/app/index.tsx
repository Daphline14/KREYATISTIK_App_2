import { useEffect } from "react";
import { View, Text, Image, StyleSheet, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { useAuth } from "../src/auth";
import { COLORS, LOGO_URL } from "../src/api";

export default function Index() {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (loading) return;
    const timer = setTimeout(() => {
      if (user) router.replace("/(tabs)/home");
      else router.replace("/login");
    }, 1200);
    return () => clearTimeout(timer);
  }, [loading, user]);

  return (
    <View style={styles.container} testID="splash-screen">
      <Image source={{ uri: LOGO_URL }} style={styles.logo} />
      <Text style={styles.tagline}>Atizana Ayisyen • Mache Mondyal</Text>
      <ActivityIndicator color={COLORS.primary} style={{ marginTop: 32 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.accent, alignItems: "center", justifyContent: "center" },
  logo: { width: 220, height: 220, resizeMode: "contain" },
  tagline: { color: COLORS.primary, fontSize: 14, fontWeight: "600", letterSpacing: 1.2, marginTop: 12 },
});
