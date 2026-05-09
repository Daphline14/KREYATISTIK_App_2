import { useEffect, useState } from "react";
import {
  View, Text, StyleSheet, FlatList, Image, TouchableOpacity, ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { api, COLORS } from "../../src/api";

const CATS = [
  { name: "Valiz/Sandal", icon: "bag" },
  { name: "Rad/Bijou", icon: "shirt" },
  { name: "Penti", icon: "color-palette" },
  { name: "Eskilti", icon: "construct" },
  { name: "Enstriman", icon: "musical-notes" },
  { name: "Seramik", icon: "cafe" },
];

export default function Categories() {
  const router = useRouter();
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get("/products");
        setProducts(data);
        const c: Record<string, number> = {};
        data.forEach((p: any) => { c[p.category] = (c[p.category] || 0) + 1; });
        setCounts(c);
      } catch {} finally { setLoading(false); }
    })();
  }, []);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.bg }} edges={["top"]}>
      <Text style={styles.title}>Kategori</Text>
      {loading ? (
        <ActivityIndicator color={COLORS.primary} style={{ marginTop: 30 }} />
      ) : (
        <FlatList
          data={CATS}
          keyExtractor={(c) => c.name}
          numColumns={2}
          contentContainerStyle={{ padding: 12, gap: 12 }}
          columnWrapperStyle={{ gap: 12 }}
          renderItem={({ item }) => {
            const sample = products.find((p) => p.category === item.name);
            return (
              <TouchableOpacity
                style={styles.catCard}
                onPress={() => router.push({ pathname: "/(tabs)/home" })}
              >
                {sample?.image_base64 ? (
                  <Image source={{ uri: sample.image_base64 }} style={styles.catImg} />
                ) : (
                  <View style={[styles.catImg, { alignItems: "center", justifyContent: "center" }]}>
                    <Ionicons name={item.icon as any} size={36} color={COLORS.primary} />
                  </View>
                )}
                <Text style={styles.catName}>{item.name}</Text>
                <Text style={styles.catCount}>{counts[item.name] || 0} pwodwi</Text>
              </TouchableOpacity>
            );
          }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: "900", color: COLORS.text, padding: 16, paddingBottom: 6 },
  catCard: { flex: 1, backgroundColor: COLORS.surface, borderRadius: 14, overflow: "hidden", borderWidth: 1, borderColor: COLORS.border },
  catImg: { width: "100%", height: 120, backgroundColor: COLORS.bgAlt },
  catName: { fontWeight: "800", color: COLORS.text, padding: 10, paddingBottom: 2 },
  catCount: { color: COLORS.primary, fontSize: 11, fontWeight: "700", paddingHorizontal: 10, paddingBottom: 10 },
});
