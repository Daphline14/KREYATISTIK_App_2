import { View, Text, Image, StyleSheet, ScrollView, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, LOGO_URL } from "../src/api";
import { useAuth } from "../src/auth";

export default function Welcome() {
  const router = useRouter();
  const { user, signOut } = useAuth();

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={{ paddingBottom: 30 }}>
        <View style={styles.logoWrap}>
          <Image source={{ uri: LOGO_URL }} style={styles.logo} resizeMode="contain" />
          <Text style={styles.brand}>KREYATISTIK</Text>
        </View>

        <View style={styles.heroWrap}>
          <Text style={styles.byenvini}>BYENVINI</Text>
          <Text style={styles.platTitle}>SOU PLATFÒM NIMERIK</Text>
          <Text style={styles.platTitle2}>ATIZAY KREYATIV</Text>
          <View style={styles.divider} />
          <Text style={styles.subtitle}>
            Konekte Kreyatè Ayisyen ak Kliyan toupatou nan mond lan
          </Text>
        </View>

        {user && (
          <View style={styles.alreadyCard}>
            <View style={styles.alreadyAvatar}>
              <Text style={styles.alreadyInit}>{user.first_name?.[0]}{user.last_name?.[0]}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.alreadyHi}>Ou deja konekte kòm</Text>
              <Text style={styles.alreadyName}>{user.first_name} {user.last_name}</Text>
            </View>
            <Pressable
              testID="continue-app"
              onPress={() => router.replace(user.role === "artisan" ? "/dashboard" : "/(tabs)/home")}
              style={({ pressed }) => [styles.continueBtn, pressed && { opacity: 0.85 }]}
            >
              <Text style={styles.continueText}>Kontinye</Text>
              <Ionicons name="arrow-forward" size={16} color="#fff" />
            </Pressable>
          </View>
        )}

        {/* Atis/Atizan welcome card */}
        <View style={[styles.card, { borderColor: COLORS.primary + "55" }]}>
          <View style={styles.cardHeader}>
            <View style={[styles.cardIcon, { backgroundColor: COLORS.primary + "22" }]}>
              <Ionicons name="color-palette" size={26} color={COLORS.primary} />
            </View>
            <Text style={styles.cardTitle}>Pou Atis ak Atizan yo</Text>
          </View>
          <Text style={styles.cardText}>
            <Text style={styles.bold}>Byenveni Chè Atizan!</Text> {"\n"}
            Platfòm KREYATISTIK la ofri w yon espas pwofesyonèl pou w prezante kreyasyon w yo,
            jwenn nouvo kliyan ann Ayiti ak nan dyaspora a, epi devlope biznis ou.
          </Text>
          <View style={styles.bullets}>
            <View style={styles.bullet}><Ionicons name="checkmark-circle" size={16} color={COLORS.success} /><Text style={styles.bulletText}>Kreye boutik ou gratis</Text></View>
            <View style={styles.bullet}><Ionicons name="checkmark-circle" size={16} color={COLORS.success} /><Text style={styles.bulletText}>Jere kòmand ak peyman</Text></View>
            <View style={styles.bullet}><Ionicons name="checkmark-circle" size={16} color={COLORS.success} /><Text style={styles.bulletText}>Resevwa fòmasyon dijital</Text></View>
          </View>
          <Pressable
            testID="role-artisan"
            onPress={() => router.push({ pathname: "/login", params: { role: "artisan" } })}
            style={({ pressed }) => [styles.cardBtn, pressed && { opacity: 0.85 }]}
          >
            <Text style={styles.cardBtnText}>Antre kòm Atizan</Text>
            <Ionicons name="arrow-forward" size={18} color="#fff" />
          </Pressable>
        </View>

        {/* Kliyan welcome card */}
        <View style={[styles.card, { borderColor: COLORS.secondary + "55" }]}>
          <View style={styles.cardHeader}>
            <View style={[styles.cardIcon, { backgroundColor: COLORS.secondary + "22" }]}>
              <Ionicons name="bag-handle" size={26} color={COLORS.secondary} />
            </View>
            <Text style={styles.cardTitle}>Pou Kliyan yo</Text>
          </View>
          <Text style={styles.cardText}>
            <Text style={styles.bold}>Byenveni Chè Kliyan!</Text>{"\n"}
            Misyon nou se mete w an valè kòm kliyan, fasilite aksè ou ak atizana lokal otantik,
            epi garanti ou jwenn pwodwi ki gen bon kalite ak pri konpetitif.
          </Text>
          <View style={styles.bullets}>
            <View style={styles.bullet}><Ionicons name="checkmark-circle" size={16} color={COLORS.success} /><Text style={styles.bulletText}>Achte pwodwi otantik ayisyen</Text></View>
            <View style={styles.bullet}><Ionicons name="checkmark-circle" size={16} color={COLORS.success} /><Text style={styles.bulletText}>Peye ak MonCash, NatCash, Stripe</Text></View>
            <View style={styles.bullet}><Ionicons name="checkmark-circle" size={16} color={COLORS.success} /><Text style={styles.bulletText}>Livrezon lokal ak entènasyonal</Text></View>
          </View>
          <Pressable
            testID="role-buyer"
            onPress={() => router.push({ pathname: "/login", params: { role: "buyer" } })}
            style={({ pressed }) => [styles.cardBtn, { backgroundColor: COLORS.secondary, borderColor: COLORS.secondaryDark }, pressed && { opacity: 0.85 }]}
          >
            <Text style={styles.cardBtnText}>Antre kòm Kliyan</Text>
            <Ionicons name="arrow-forward" size={18} color="#fff" />
          </Pressable>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Pou jwenn èd, kontakte:</Text>
          <Text style={styles.footerEmail}>contact@kreyatistik.com</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  logoWrap: { alignItems: "center", marginTop: 14, marginBottom: 8 },
  logo: { width: 110, height: 110 },
  brand: { color: COLORS.primary, fontSize: 22, fontWeight: "900", letterSpacing: 3, marginTop: 4 },
  heroWrap: { alignItems: "center", paddingHorizontal: 22, marginBottom: 18 },
  byenvini: { color: COLORS.primary, fontSize: 26, fontWeight: "900", letterSpacing: 6 },
  platTitle: { color: COLORS.text, fontSize: 14, fontWeight: "800", letterSpacing: 2, marginTop: 2 },
  platTitle2: { color: COLORS.text, fontSize: 14, fontWeight: "800", letterSpacing: 2 },
  divider: { width: 60, height: 2, backgroundColor: COLORS.primary, marginTop: 10, marginBottom: 10, borderRadius: 1 },
  subtitle: { color: COLORS.textMuted, fontSize: 12, textAlign: "center", fontStyle: "italic" },
  card: { marginHorizontal: 16, marginBottom: 14, padding: 16, backgroundColor: COLORS.surface, borderRadius: 18, borderWidth: 1.5 },
  cardHeader: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 10 },
  cardIcon: { width: 50, height: 50, borderRadius: 25, alignItems: "center", justifyContent: "center" },
  cardTitle: { fontSize: 17, fontWeight: "900", color: COLORS.text },
  cardText: { color: COLORS.textMuted, fontSize: 13, lineHeight: 19, marginBottom: 10 },
  bold: { color: COLORS.text, fontWeight: "800" },
  bullets: { gap: 6, marginBottom: 14 },
  bullet: { flexDirection: "row", alignItems: "center", gap: 8 },
  bulletText: { color: COLORS.text, fontSize: 12, fontWeight: "600" },
  cardBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, backgroundColor: COLORS.primary, paddingVertical: 13, borderRadius: 999, borderWidth: 2, borderColor: COLORS.secondaryDark },
  cardBtnText: { color: "#fff", fontWeight: "900", fontSize: 14, letterSpacing: 1 },
  footer: { alignItems: "center", marginTop: 6 },
  footerText: { color: COLORS.textMuted, fontSize: 11 },
  footerEmail: { color: COLORS.primary, fontSize: 12, fontWeight: "700", marginTop: 2 },
  alreadyCard: { flexDirection: "row", alignItems: "center", gap: 12, marginHorizontal: 16, marginBottom: 14, padding: 12, backgroundColor: COLORS.bgAlt, borderRadius: 14, borderWidth: 1, borderColor: COLORS.primary + "55" },
  alreadyAvatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.primary, alignItems: "center", justifyContent: "center" },
  alreadyInit: { color: "#fff", fontWeight: "900" },
  alreadyHi: { color: COLORS.textMuted, fontSize: 11 },
  alreadyName: { color: COLORS.text, fontWeight: "800", fontSize: 14 },
  continueBtn: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: COLORS.primary, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 999 },
  continueText: { color: "#fff", fontWeight: "800", fontSize: 12 },
});
