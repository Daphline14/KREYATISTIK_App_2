import { View, Text, StyleSheet, FlatList, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "../../src/api";

const MOCK_CONVOS = [
  { id: "1", name: "Atelye Marie", last: "Mèsi anpil pou kòmand ou! Pwodwi a ap voye demen.", time: "2h", unread: 2, avatar: "AM" },
  { id: "2", name: "Atelye Darlla", last: "Mwen gen modèl la nan koulè ble tou si w enterese.", time: "1j", unread: 0, avatar: "AD" },
  { id: "3", name: "Bwa Patrick", last: "Bonjou! Ki dimansyon ou bezwen?", time: "3j", unread: 1, avatar: "BP" },
];

export default function Messages() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.bg }} edges={["top"]}>
      <Text style={styles.title}>Mesaj</Text>
      <FlatList
        data={MOCK_CONVOS}
        keyExtractor={(c) => c.id}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.row}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{item.avatar}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <View style={styles.line1}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.time}>{item.time}</Text>
              </View>
              <Text style={styles.preview} numberOfLines={1}>{item.last}</Text>
            </View>
            {item.unread > 0 && (
              <View style={styles.unread}>
                <Text style={styles.unreadText}>{item.unread}</Text>
              </View>
            )}
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: "900", color: COLORS.text, padding: 16 },
  row: { flexDirection: "row", alignItems: "center", gap: 12, padding: 12, marginHorizontal: 12, marginBottom: 8, backgroundColor: COLORS.surface, borderRadius: 14, borderWidth: 1, borderColor: COLORS.border },
  avatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: COLORS.primary, alignItems: "center", justifyContent: "center" },
  avatarText: { color: "#fff", fontWeight: "900" },
  line1: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  name: { fontWeight: "800", color: COLORS.text },
  time: { fontSize: 11, color: COLORS.textMuted },
  preview: { color: COLORS.textMuted, fontSize: 12, marginTop: 2 },
  unread: { backgroundColor: COLORS.primary, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, minWidth: 22, alignItems: "center" },
  unreadText: { color: "#fff", fontSize: 11, fontWeight: "800" },
});
