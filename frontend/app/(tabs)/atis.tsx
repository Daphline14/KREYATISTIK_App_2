import { useState, useRef, useEffect } from "react";
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView,
  KeyboardAvoidingView, Platform, ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { api, COLORS } from "../../src/api";

type Msg = { from: "user" | "bot"; text: string };

export default function Atis() {
  const [msgs, setMsgs] = useState<Msg[]>([
    { from: "bot", text: "Bonjou! Mwen se Atis Nimerik, asistan kiltirèl ou. Kòman mwen ka ede w jodi a? 🇭🇹" },
  ]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [sessionId, setSessionId] = useState<string | undefined>();
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
  }, [msgs]);

  const send = async () => {
    if (!input.trim() || sending) return;
    const text = input.trim();
    setInput("");
    setMsgs((m) => [...m, { from: "user", text }]);
    setSending(true);
    try {
      const { data } = await api.post("/atis/chat", { message: text, session_id: sessionId, lang: "ht" });
      setSessionId(data.session_id);
      setMsgs((m) => [...m, { from: "bot", text: data.reply }]);
    } catch (e: any) {
      setMsgs((m) => [...m, { from: "bot", text: "Padon, mwen pa ka reponn kounye a. Eseye ankò." }]);
    } finally {
      setSending(false);
    }
  };

  const suggestions = [
    "Ki sa atizana ayisyen ye?",
    "Konsèy pou vann pwodwi a",
    "Eksplike Vodou kiltirèl",
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.bg }} edges={["top"]}>
      <View style={styles.header}>
        <View style={styles.botAvatar}>
          <Ionicons name="sparkles" size={20} color="#fff" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Atis Nimerik</Text>
          <Text style={styles.sub}>
            <View style={styles.dotOnline} />  Asistan kiltirèl • Kreyòl
          </Text>
        </View>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
        keyboardVerticalOffset={80}
      >
        <ScrollView ref={scrollRef} style={{ flex: 1 }} contentContainerStyle={{ padding: 16, gap: 10 }}>
          {msgs.map((m, i) => (
            <View key={i} style={[styles.bubble, m.from === "user" ? styles.userBubble : styles.botBubble]}>
              <Text style={[styles.bubbleText, m.from === "user" && { color: "#fff" }]}>{m.text}</Text>
            </View>
          ))}
          {sending && (
            <View style={styles.botBubble}>
              <ActivityIndicator color={COLORS.primary} size="small" />
            </View>
          )}
        </ScrollView>

        {msgs.length <= 1 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}>
            {suggestions.map((s) => (
              <TouchableOpacity key={s} style={styles.sugg} onPress={() => setInput(s)}>
                <Text style={styles.suggText}>{s}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}

        <View style={styles.inputRow}>
          <TextInput
            testID="atis-input"
            style={styles.input}
            placeholder="Mande Atis yon bagay..."
            value={input}
            onChangeText={setInput}
            placeholderTextColor={COLORS.textMuted}
            multiline
          />
          <TouchableOpacity testID="atis-send" style={styles.sendBtn} onPress={send} disabled={sending || !input.trim()}>
            <Ionicons name="send" size={18} color="#fff" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", gap: 10, padding: 16, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  botAvatar: { width: 42, height: 42, borderRadius: 21, backgroundColor: COLORS.primary, alignItems: "center", justifyContent: "center" },
  title: { fontWeight: "800", color: COLORS.text, fontSize: 16 },
  sub: { fontSize: 11, color: COLORS.textMuted, flexDirection: "row", alignItems: "center" },
  dotOnline: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.success },
  bubble: { maxWidth: "82%", padding: 12, borderRadius: 16 },
  userBubble: { alignSelf: "flex-end", backgroundColor: COLORS.primary, borderBottomRightRadius: 4 },
  botBubble: { alignSelf: "flex-start", backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, borderBottomLeftRadius: 4 },
  bubbleText: { color: COLORS.text, fontSize: 14, lineHeight: 20 },
  sugg: { backgroundColor: "#FFF7EE", paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: COLORS.primary },
  suggText: { color: COLORS.primary, fontSize: 12, fontWeight: "600" },
  inputRow: { flexDirection: "row", padding: 12, gap: 8, alignItems: "flex-end", borderTopWidth: 1, borderTopColor: COLORS.border, backgroundColor: COLORS.surface },
  input: { flex: 1, backgroundColor: COLORS.bg, borderRadius: 22, paddingHorizontal: 16, paddingVertical: 10, fontSize: 14, maxHeight: 100, color: COLORS.text },
  sendBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.primary, alignItems: "center", justifyContent: "center" },
});
