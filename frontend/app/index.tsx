import { useEffect } from "react";
import { View, Text, Image, StyleSheet } from "react-native";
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
      else router.replace("/welcome");
    }, 1400);
    return () => clearTimeout(timer);
  }, [loading, user]);

  return (
    <View style={styles.container} testID="splash-screen">
      <Image source={{ uri: LOGO_URL }} style={styles.logo} resizeMode="contain" />
      <Text style={styles.brand}>KREYATISTIK</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, alignItems: "center", justifyContent: "center" },
  logo: { width: 200, height: 200 },
  brand: { color: COLORS.primary, fontSize: 22, fontWeight: "900", letterSpacing: 4, marginTop: 12 },
});
