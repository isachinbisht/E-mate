import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useRef, useState } from "react";
import {
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Header } from "@/components/Header";
import { NoiseOverlay } from "@/components/NoiseOverlay";
import { SAMPLE_CHAT, type SampleMessage } from "@/constants/data";
import { useColors } from "@/hooks/useColors";

const QUICK_PROMPTS = [
  "explain like I'm 5",
  "make a quick mnemonic",
  "give me a 1-line definition",
  "what's the trick to remember this?",
];

const FAUX_REPLIES = [
  "ok lemme break it down for you real quick — ",
  "easy. think of it this way: ",
  "real talk, the trick is — ",
  "ok say less. here's the move: ",
];

export default function AskScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [messages, setMessages] = useState<SampleMessage[]>([...SAMPLE_CHAT].reverse());
  const [text, setText] = useState("");
  const idRef = useRef(100);

  const send = (raw?: string) => {
    const content = (raw ?? text).trim();
    if (!content) return;
    setText("");
    const userMsg: SampleMessage = {
      id: `u${idRef.current++}`,
      role: "user",
      text: content,
    };
    setMessages((prev) => [userMsg, ...prev]);
    setTimeout(() => {
      const reply = FAUX_REPLIES[Math.floor(Math.random() * FAUX_REPLIES.length)]!;
      const aiMsg: SampleMessage = {
        id: `a${idRef.current++}`,
        role: "ai",
        text: `${reply}${content.toLowerCase().replace(/[?.!]/g, "")} basically comes down to one core idea, and once that clicks, everything else falls into place. want me to drill deeper or move on?`,
      };
      setMessages((prev) => [aiMsg, ...prev]);
    }, 700);
  };

  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <LinearGradient
        colors={["#1a0a2e", "#07050d", "#07050d"]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 0.4 }}
        style={StyleSheet.absoluteFill}
      />
      <NoiseOverlay density={100} opacity={0.05} />

      <Header
        title="Ask E-mate"
        subtitle="online · brain rot–free zone"
        right={
          <View style={[styles.statusDot, { backgroundColor: colors.lime }]} />
        }
      />

      <KeyboardAvoidingView
        behavior="padding"
        style={{ flex: 1 }}
        keyboardVerticalOffset={0}
      >
        <FlatList
          data={messages}
          keyExtractor={(m) => m.id}
          inverted
          contentContainerStyle={{ paddingHorizontal: 14, paddingTop: 12, paddingBottom: 12 }}
          keyboardDismissMode="interactive"
          keyboardShouldPersistTaps="handled"
          renderItem={({ item }) => <Bubble msg={item} />}
        />

        {/* quick prompts */}
        <View style={styles.quickWrap}>
          <FlatList
            data={QUICK_PROMPTS}
            keyExtractor={(p) => p}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 14, gap: 8 }}
            renderItem={({ item }) => (
              <Pressable
                onPress={() => send(item)}
                style={[styles.prompt, { backgroundColor: colors.card, borderColor: colors.border }]}
              >
                <Text style={[styles.promptText, { color: colors.foreground }]}>{item}</Text>
              </Pressable>
            )}
          />
        </View>

        {/* input bar */}
        <View
          style={[
            styles.inputWrap,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              paddingBottom: bottomPad + 8,
            },
          ]}
        >
          <View style={styles.inputRow}>
            <Pressable style={[styles.iconBtn, { backgroundColor: colors.muted }]}>
              <Feather name="plus" size={20} color={colors.mutedForeground} />
            </Pressable>
            <TextInput
              value={text}
              onChangeText={setText}
              placeholder="message e-mate…"
              placeholderTextColor={colors.mutedForeground}
              style={[styles.input, { color: colors.foreground }]}
              multiline
              onSubmitEditing={() => send()}
            />
            {text.trim().length > 0 ? (
              <Pressable onPress={() => send()}>
                <LinearGradient
                  colors={[colors.iris3, colors.iris1, colors.iris2]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.sendBtn}
                >
                  <Feather name="arrow-up" size={20} color="#fff" />
                </LinearGradient>
              </Pressable>
            ) : (
              <Pressable>
                <LinearGradient
                  colors={[colors.iris3, colors.iris1, colors.iris2]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.sendBtn}
                >
                  <Feather name="mic" size={20} color="#fff" />
                </LinearGradient>
              </Pressable>
            )}
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

function Bubble({ msg }: { msg: SampleMessage }) {
  const colors = useColors();
  if (msg.role === "user") {
    return (
      <View style={[styles.row, { justifyContent: "flex-end" }]}>
        <LinearGradient
          colors={[colors.iris1, colors.iris4]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.bubble, styles.userBubble]}
        >
          <Text style={[styles.bubbleText, { color: "#fff" }]}>{msg.text}</Text>
        </LinearGradient>
      </View>
    );
  }
  return (
    <View style={styles.row}>
      <LinearGradient
        colors={[colors.iris3, colors.iris1, colors.iris2]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.aiAvatar}
      />
      <View
        style={[
          styles.bubble,
          styles.aiBubble,
          { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 },
        ]}
      >
        <Text style={[styles.bubbleText, { color: colors.foreground }]}>{msg.text}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  row: {
    flexDirection: "row",
    alignItems: "flex-end",
    marginBottom: 10,
    gap: 8,
  },
  aiAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    marginBottom: 2,
  },
  bubble: {
    maxWidth: "78%",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
  },
  userBubble: {
    borderBottomRightRadius: 6,
  },
  aiBubble: {
    borderBottomLeftRadius: 6,
  },
  bubbleText: {
    fontFamily: "Inter_500Medium",
    fontSize: 15,
    lineHeight: 21,
  },
  quickWrap: {
    paddingVertical: 8,
  },
  prompt: {
    height: 36,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  promptText: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
  },
  inputWrap: {
    borderTopWidth: 1,
    paddingHorizontal: 12,
    paddingTop: 8,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  input: {
    flex: 1,
    minHeight: 38,
    maxHeight: 120,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontFamily: "Inter_500Medium",
    fontSize: 15,
  },
  sendBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#a855f7",
    shadowOpacity: 0.6,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 0 },
  },
});
