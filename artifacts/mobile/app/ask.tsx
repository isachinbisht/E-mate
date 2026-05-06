import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Header } from "@/components/Header";
import { NoiseOverlay } from "@/components/NoiseOverlay";
import { useMode } from "@/context/ModeContext";
import { useUser } from "@/context/UserContext";
import { useColors } from "@/hooks/useColors";
import Markdown from "react-native-markdown-display";
import { streamChat, type ChatMsg, type LLMModel } from "@/lib/llm";
import { isSttSupported, speak, startListening, stopSpeaking } from "@/lib/voice";

type ChatItem = { id: string; role: "user" | "ai"; text: string; pending?: boolean };

const QUICK_PROMPTS = [
  "explain like I'm 5",
  "make a quick mnemonic",
  "give me a 1-line definition",
  "what's the trick to remember this?",
];

export default function AskScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useUser();
  const { mode } = useMode();
  const params = useLocalSearchParams<{ voice?: string; topic?: string }>();
  const topicParam = typeof params?.topic === "string" ? params.topic : undefined;

  const [messages, setMessages] = useState<ChatItem[]>([
    {
      id: "intro",
      role: "ai",
      text: topicParam
        ? `let's lock in on **${topicParam}** 📌\nI'll keep replies tight to your syllabus. ask me anything — explain, summarise, give 5 PYQs, generate flashcards, etc.`
        : user?.isGuest
          ? "yo! I'm E-mate. ask me anything about your study — homework, exam tricks, mnemonics, the whole vibe. (sign in to save chats 👀)"
          : `yo ${user?.name?.split(" ")[0] ?? "friend"}! I'm E-mate. ${user?.classLevel ? `tuned for ${user.classLevel}` : "ready when you are"}${user?.board ? ` · ${user.board}` : ""}. ask me anything ✨`,
    },
  ]);
  const [text, setText] = useState(topicParam ? `Explain ${topicParam} like a topper` : "");
  const [busy, setBusy] = useState(false);
  const [voiceMode, setVoiceMode] = useState(params?.voice === "1");
  const [listening, setListening] = useState(false);
  const [selectedModel, setSelectedModel] = useState<LLMModel>("gemini-1.5-flash");
  const stopListenRef = useRef<(() => void) | null>(null);
  const idRef = useRef(100);

  const sttAvailable = isSttSupported();

  useEffect(() => {
    return () => {
      stopListenRef.current?.();
      stopSpeaking();
    };
  }, []);

  useEffect(() => {
    if (!voiceMode) {
      stopListenRef.current?.();
      setListening(false);
      stopSpeaking();
    }
  }, [voiceMode]);

  const send = async (raw?: string) => {
    const content = (raw ?? text).trim();
    if (!content || busy) return;
    setText("");
    const userMsg: ChatItem = { id: `u${idRef.current++}`, role: "user", text: content };
    const placeholder: ChatItem = { id: `a${idRef.current++}`, role: "ai", text: "", pending: true };
    setMessages((prev) => [placeholder, userMsg, ...prev]);
    setBusy(true);

    const history: ChatMsg[] = [...messages]
      .reverse()
      .filter((m) => !m.pending)
      .map((m) => ({ role: m.role === "user" ? "user" : "assistant", content: m.text }));
    history.push({ role: "user", content });

    try {
      const profileWithTopic = topicParam && user
        ? { ...user, goal: `Focus topic: ${topicParam}` }
        : user;
      
      const stream = streamChat({ messages: history, profile: profileWithTopic, mode, modelType: selectedModel });
      let finalText = "";
      
      // Clear pending state immediately since we're streaming
      setMessages((prev) =>
        prev.map((m) => (m.id === placeholder.id ? { ...m, text: "", pending: false } : m)),
      );

      for await (const chunk of stream) {
        finalText += chunk;
        setMessages((prev) =>
          prev.map((m) => (m.id === placeholder.id ? { ...m, text: finalText } : m)),
        );
      }
      
      if (!finalText) {
        finalText = "hmm, my brain blanked. try asking again?";
        setMessages((prev) =>
          prev.map((m) => (m.id === placeholder.id ? { ...m, text: finalText } : m)),
        );
      }
      
      if (voiceMode) speak(finalText);
    } catch (e: any) {
      const msg = e?.message ?? "couldn't reach the AI right now.";
      setMessages((prev) =>
        prev.map((m) => (m.id === placeholder.id ? { ...m, text: msg, pending: false } : m)),
      );
    } finally {
      setBusy(false);
    }
  };

  const startVoiceCapture = () => {
    if (!sttAvailable) return;
    setListening(true);
    setText("");
    stopListenRef.current = startListening({
      onResult: (transcript, isFinal) => {
        setText(transcript);
        if (isFinal) {
          stopListenRef.current?.();
          setListening(false);
          send(transcript);
        }
      },
      onEnd: () => setListening(false),
      onError: () => setListening(false),
    });
  };

  const stopVoiceCapture = () => {
    stopListenRef.current?.();
    setListening(false);
  };

  const toggleVoiceMode = () => {
    setVoiceMode((v) => !v);
  };

  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <LinearGradient
        colors={["#0d1208", "#000000", "#000000"]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 0.4 }}
        style={StyleSheet.absoluteFill}
      />
      <NoiseOverlay density={100} opacity={0.05} />

      <Header
        title="Ask E-mate"
        subtitle={voiceMode ? "voice mode · I'll speak back 🎙️" : "online · brain rot–free zone"}
        right={
          <Pressable onPress={toggleVoiceMode}>
            <View
              style={[
                styles.voiceToggle,
                {
                  backgroundColor: voiceMode ? colors.lime : colors.card,
                  borderColor: voiceMode ? colors.lime : colors.border,
                },
              ]}
            >
              <Feather
                name="volume-2"
                size={14}
                color={voiceMode ? "#0a0a0a" : colors.mutedForeground}
              />
            </View>
          </Pressable>
        }
      />

      <View style={styles.modelSelectorContainer}>
        {(["gemini-1.5-flash", "gemini-1.5-pro", "claude-3-5-sonnet"] as LLMModel[]).map((m) => (
          <Pressable
            key={m}
            onPress={() => setSelectedModel(m)}
            style={[
              styles.modelPill,
              { backgroundColor: selectedModel === m ? colors.lime : colors.card, borderColor: selectedModel === m ? colors.lime : colors.border }
            ]}
          >
            <Text style={[
              styles.modelPillText, 
              { color: selectedModel === m ? "#0a0a0a" : colors.mutedForeground }
            ]}>
              {m === "gemini-1.5-flash" ? "Flash" : m === "gemini-1.5-pro" ? "Pro" : "Claude"}
            </Text>
          </Pressable>
        ))}
      </View>

      <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }} keyboardVerticalOffset={0}>
        <FlatList
          data={messages}
          keyExtractor={(m) => m.id}
          inverted
          contentContainerStyle={{ paddingHorizontal: 14, paddingTop: 12, paddingBottom: 12 }}
          keyboardDismissMode="interactive"
          keyboardShouldPersistTaps="handled"
          renderItem={({ item }) => <Bubble msg={item} />}
        />

        {messages.length <= 1 && (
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
        )}

        <View
          style={[
            styles.inputWrap,
            {
              paddingBottom: bottomPad + 8,
              paddingHorizontal: 16,
              paddingTop: 8,
            },
          ]}
        >
          {voiceMode && listening ? (
            <View style={[styles.listeningBar, { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: 24 }]}>
              <ListeningDots color={colors.lime} />
              <Text style={[styles.listeningText, { color: colors.foreground }]} numberOfLines={1}>
                {text || "listening… speak clearly"}
              </Text>
              <Pressable onPress={stopVoiceCapture}>
                <View style={[styles.stopBtn, { backgroundColor: colors.destructive }]}>
                  <Feather name="square" size={14} color="#fff" />
                </View>
              </Pressable>
            </View>
          ) : (
            <View style={[styles.unifiedInputPill, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Pressable
                style={styles.pillIconLeft}
                onPress={() => setMessages([messages[messages.length - 1]!])}
              >
                <Feather name="refresh-cw" size={16} color={colors.mutedForeground} />
              </Pressable>
              
              <TextInput
                value={text}
                onChangeText={setText}
                placeholder={voiceMode && !sttAvailable ? "Voice input unavailable" : "Message E-mate..."}
                placeholderTextColor={colors.mutedForeground}
                style={[styles.unifiedInput, { color: colors.foreground }]}
                multiline
                editable={!busy}
                onSubmitEditing={() => send()}
              />

              {text.trim().length > 0 ? (
                <Pressable onPress={() => send()} disabled={busy} style={styles.pillIconRight}>
                  <View style={[styles.sendBtnSmall, { backgroundColor: colors.lime, opacity: busy ? 0.6 : 1 }]}>
                    {busy ? (
                      <ActivityIndicator size="small" color="#0a0a0a" />
                    ) : (
                      <Feather name="arrow-up" size={16} color="#0a0a0a" />
                    )}
                  </View>
                </Pressable>
              ) : (
                <Pressable
                  onPress={() => {
                    if (voiceMode && sttAvailable) startVoiceCapture();
                    else setVoiceMode(true);
                  }}
                  disabled={busy}
                  style={styles.pillIconRight}
                >
                  <View style={[styles.sendBtnSmall, { backgroundColor: colors.lime }]}>
                    <Feather name="mic" size={16} color="#0a0a0a" />
                  </View>
                </Pressable>
              )}
            </View>
          )}
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

function ListeningDots({ color }: { color: string }) {
  const a = useSharedValue(0);
  const b = useSharedValue(0);
  const c = useSharedValue(0);
  useEffect(() => {
    const seq = (v: typeof a, delay: number) => {
      v.value = withRepeat(
        withSequence(
          withTiming(0, { duration: delay }),
          withTiming(1, { duration: 400, easing: Easing.inOut(Easing.ease) }),
          withTiming(0, { duration: 400, easing: Easing.inOut(Easing.ease) }),
        ),
        -1,
        false,
      );
    };
    seq(a, 0);
    seq(b, 150);
    seq(c, 300);
    return () => {
      cancelAnimation(a);
      cancelAnimation(b);
      cancelAnimation(c);
    };
  }, [a, b, c]);
  const sa = useAnimatedStyle(() => ({ opacity: 0.3 + a.value * 0.7, transform: [{ scaleY: 0.4 + a.value * 1.4 }] }));
  const sb = useAnimatedStyle(() => ({ opacity: 0.3 + b.value * 0.7, transform: [{ scaleY: 0.4 + b.value * 1.4 }] }));
  const sc = useAnimatedStyle(() => ({ opacity: 0.3 + c.value * 0.7, transform: [{ scaleY: 0.4 + c.value * 1.4 }] }));
  return (
    <View style={styles.dotsRow}>
      <Animated.View style={[styles.dotBar, { backgroundColor: color }, sa]} />
      <Animated.View style={[styles.dotBar, { backgroundColor: color }, sb]} />
      <Animated.View style={[styles.dotBar, { backgroundColor: color }, sc]} />
    </View>
  );
}

function Bubble({ msg }: { msg: ChatItem }) {
  const colors = useColors();
  if (msg.role === "user") {
    return (
      <View style={[styles.row, { justifyContent: "flex-end" }]}>
        <View style={[styles.bubble, styles.userBubble, { backgroundColor: colors.card }]}>
          <Text style={[styles.bubbleText, { color: colors.foreground }]}>{msg.text}</Text>
        </View>
      </View>
    );
  }
  return (
    <View style={[styles.row, { alignItems: "flex-start", marginBottom: 24, gap: 14 }]}>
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
          { backgroundColor: "transparent", borderWidth: 0, maxWidth: "100%", paddingHorizontal: 0, paddingTop: 0, flex: 1 },
        ]}
      >
        {msg.pending ? (
          <ListeningDots color={colors.lime} />
        ) : (
          <Markdown
            style={{
              body: { color: colors.foreground, fontFamily: "Inter_400Regular", fontSize: 16, lineHeight: 26 },
              paragraph: { marginTop: 0, marginBottom: 16 },
              code_inline: { backgroundColor: colors.card, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, fontFamily: "Courier", borderWidth: 1, borderColor: colors.border },
              fence: { backgroundColor: colors.card, padding: 12, borderRadius: 8, borderColor: colors.border, borderWidth: 1, marginTop: 8, marginBottom: 16 },
              heading1: { fontFamily: "Outfit_700Bold", fontSize: 22, marginTop: 12, marginBottom: 8 },
              heading2: { fontFamily: "Outfit_700Bold", fontSize: 18, marginTop: 12, marginBottom: 8 },
              list_item: { marginBottom: 8 },
            }}
          >
            {msg.text || " "}
          </Markdown>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  voiceToggle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  modelSelectorContainer: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  modelPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
  },
  modelPillText: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
  },
  row: {
    flexDirection: "row",
    alignItems: "flex-end",
    marginBottom: 10,
    gap: 8,
  },
  aiAvatar: { width: 30, height: 30, borderRadius: 15, marginTop: 2 },
  bubble: {
    maxWidth: "85%",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 22,
  },
  userBubble: { borderBottomRightRadius: 6 },
  aiBubble: { borderBottomLeftRadius: 6 },
  bubbleText: { fontFamily: "Inter_400Regular", fontSize: 16, lineHeight: 24 },
  quickWrap: { paddingVertical: 8, paddingBottom: 16 },
  prompt: {
    height: 36,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  promptText: { fontFamily: "Inter_500Medium", fontSize: 13 },
  inputWrap: {
    borderTopWidth: 0,
  },
  unifiedInputPill: {
    flexDirection: "row",
    alignItems: "flex-end",
    borderWidth: 1,
    borderRadius: 28,
    minHeight: 52,
  },
  pillIconLeft: {
    width: 44,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
  },
  unifiedInput: {
    flex: 1,
    minHeight: 52,
    maxHeight: 120,
    paddingTop: 16,
    paddingBottom: 16,
    paddingRight: 10,
    fontFamily: "Inter_400Regular",
    fontSize: 16,
    lineHeight: 20,
  },
  pillIconRight: {
    width: 46,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
  },
  sendBtnSmall: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  listeningBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 10,
    paddingHorizontal: 4,
  },
  listeningText: {
    flex: 1,
    fontFamily: "Inter_500Medium",
    fontSize: 14,
  },
  stopBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  dotsRow: {
    flexDirection: "row",
    gap: 4,
    alignItems: "center",
    height: 22,
  },
  dotBar: {
    width: 4,
    height: 16,
    borderRadius: 2,
  },
});
