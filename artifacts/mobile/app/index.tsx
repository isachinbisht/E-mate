import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ActionCard } from "@/components/ActionCard";
import { MicBar } from "@/components/MicBar";
import { ModePill } from "@/components/ModePill";
import { NoiseOverlay } from "@/components/NoiseOverlay";
import { Orb } from "@/components/Orb";
import { MODES } from "@/constants/data";
import { useMode } from "@/context/ModeContext";
import { useUser } from "@/context/UserContext";
import { useColors } from "@/hooks/useColors";

const ORB_QUERIES_BY_TRACK: Record<string, string[]> = {
  jee: [
    "give me 5 must-do JEE physics problems for tonight",
    "what's the trick to remember projectile motion?",
    "drop a 30-min revision plan for organic chem",
    "explain rotational dynamics in one line",
  ],
  neet: [
    "what's the easiest way to memorize the krebs cycle?",
    "give me 10 NEET-style biology MCQs",
    "explain photosynthesis in one line",
    "drop a quick revision plan for human physiology",
  ],
  upsc: [
    "summarize the indian constitution preamble",
    "give me 5 UPSC prelims-style polity questions",
    "explain the directive principles in one line",
    "drop a daily plan for current affairs",
  ],
  school: [
    "explain photosynthesis like I'm 12",
    "give me 5 quick algebra problems",
    "what's the trick to remember the periodic table?",
    "drop a 30-min revision plan for tonight",
  ],
  college: [
    "explain dynamic programming with one example",
    "give me a quick DBMS normalization recap",
    "what's the trick to ace OS interviews?",
    "drop a 1-hour study plan",
  ],
  skill: [
    "what should I build to learn react?",
    "give me 3 portfolio project ideas",
    "explain closures in one line",
    "drop a 1-month roadmap to land a junior dev role",
  ],
  default: [
    "what's the trick to remember the periodic table?",
    "give me 5 must-do problems for tonight",
    "explain photosynthesis in one line",
    "drop a 30-min revision plan for tonight",
  ],
};

export default function Home() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { mode, setMode } = useMode();
  const { user, isGuest, signOut } = useUser();
  const [view, setView] = useState<"orb" | "menu">("orb");
  const [queryIdx, setQueryIdx] = useState(0);
  const activeMeta = MODES.find((m) => m.id === mode) ?? MODES[1]!;

  const queries = ORB_QUERIES_BY_TRACK[user?.track ?? "default"] ?? ORB_QUERIES_BY_TRACK.default!;
  const firstName = user?.name?.split(" ")[0] ?? "friend";
  const initial = (user?.name ?? "?").charAt(0).toUpperCase();

  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top + 12;

  const handleOrbTap = () => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setQueryIdx((i) => (i + 1) % queries.length);
  };

  const goPaper = () => {
    if (mode === "hard" && isGuest) {
      router.push("/paper?promptUpgrade=1");
      return;
    }
    router.push("/paper");
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <NoiseOverlay density={140} opacity={0.04} />

      <View pointerEvents="none" style={styles.contoursWrap}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <View
            key={i}
            style={[
              styles.contour,
              {
                width: 220 + i * 50,
                height: 220 + i * 50,
                borderRadius: 200 + i * 40,
                opacity: 0.05 + i * 0.005,
              },
            ]}
          />
        ))}
      </View>

      {view === "orb" ? (
        <Animated.View entering={FadeIn.duration(300)} style={{ flex: 1, paddingTop: topPad }}>
          <View style={styles.topPillRow}>
            <View style={[styles.pill, { backgroundColor: colors.lime }]}>
              <Text style={styles.pillText}>E-mate</Text>
            </View>
          </View>
          <View style={styles.onlineRow}>
            <View style={[styles.onlineDot, { backgroundColor: colors.lime }]} />
            <Text style={[styles.onlineText, { color: colors.mutedForeground }]}>
              {isGuest ? "Guest mode · some features locked" : "Online"}
            </Text>
          </View>

          <View style={styles.orbCenter}>
            <Orb size={240} glowColor={colors.lime} onPress={handleOrbTap} />
          </View>

          <View style={styles.queryWrap}>
            <Text style={[styles.queryText, { color: colors.foreground }]}>
              {queries[queryIdx]!.split(" ").map((w, i, arr) => (
                <Text key={i} style={i === arr.length - 1 ? { color: colors.mutedForeground } : null}>
                  {w}
                  {i < arr.length - 1 ? " " : ""}
                </Text>
              ))}
            </Text>
          </View>

          <View style={styles.modeHintRow}>
            {MODES.map((m) => (
              <Pressable key={m.id} onPress={() => setMode(m.id)}>
                <View
                  style={[
                    styles.modeHintDot,
                    {
                      backgroundColor: mode === m.id ? m.glow : colors.border,
                      width: mode === m.id ? 28 : 8,
                    },
                  ]}
                />
              </Pressable>
            ))}
            <Text style={[styles.modeHintText, { color: colors.mutedForeground }]}>
              {activeMeta.emoji} {activeMeta.label.toLowerCase()} mode
            </Text>
          </View>

          <Pressable
            onPress={() => setView("menu")}
            style={[styles.switchView, { backgroundColor: colors.card, borderColor: colors.border }]}
          >
            <Feather name="chevron-up" size={14} color={colors.mutedForeground} />
            <Text style={[styles.switchViewText, { color: colors.mutedForeground }]}>menu</Text>
          </Pressable>

          <MicBar
            onMicPress={() => router.push("/ask?voice=1")}
            onSecondaryPress={() => setView("menu")}
            onClose={() => router.push("/ask")}
          />
        </Animated.View>
      ) : (
        <Animated.View entering={FadeIn.duration(300)} style={{ flex: 1 }}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingTop: topPad,
              paddingHorizontal: 20,
              paddingBottom: 140,
            }}
          >
            <View style={styles.menuTopRow}>
              <Pressable
                onPress={() => setView("orb")}
                style={[styles.iconBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
              >
                <Feather name="grid" size={18} color={colors.foreground} />
              </Pressable>
              <View style={styles.streakWrap}>
                <View
                  style={[styles.iconBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
                >
                  <View style={[styles.streakDot, { backgroundColor: colors.lime }]} />
                  <Text style={[styles.streakText, { color: colors.foreground }]}>14</Text>
                </View>
                <Pressable
                  onPress={signOut}
                  style={[
                    styles.avatar,
                    { backgroundColor: colors.lavender, borderColor: colors.border },
                  ]}
                >
                  <Text style={styles.avatarText}>{initial}</Text>
                </Pressable>
              </View>
            </View>

            <View style={{ marginTop: 18 }}>
              <Text style={[styles.greet, { color: colors.foreground }]}>
                Hi, {firstName} <Text>👋</Text>
              </Text>
              <Text style={[styles.bigHeading, { color: colors.foreground }]}>
                How may I help{"\n"}you today?
              </Text>
              {user?.classLevel || user?.board || user?.course ? (
                <View style={styles.contextRow}>
                  <Feather name="bookmark" size={12} color={colors.mutedForeground} />
                  <Text style={[styles.contextText, { color: colors.mutedForeground }]} numberOfLines={1}>
                    {[user?.classLevel, user?.board, user?.course].filter(Boolean).join(" · ")}
                  </Text>
                </View>
              ) : null}
            </View>

            <View style={[styles.modeRow, { marginTop: 24 }]}>
              {MODES.map((m) => (
                <ModePill
                  key={m.id}
                  mode={m}
                  active={mode === m.id}
                  onPress={() => setMode(m.id)}
                />
              ))}
            </View>

            <View style={[styles.grid, { marginTop: 18 }]}>
              <View style={{ flex: 1.05 }}>
                <ActionCard
                  title={"Question\nPaper"}
                  subtitle={mode === "hard" && isGuest ? "Hard mode locked 🔒" : "AI-tuned to your mode"}
                  icon="file-text"
                  bg={colors.lime}
                  size="tall"
                  onPress={goPaper}
                />
              </View>
              <View style={{ flex: 0.95, gap: 12 }}>
                <ActionCard
                  title={"Ask\nE-mate"}
                  icon="message-circle"
                  bg={colors.lavender}
                  size="short"
                  onPress={() => router.push("/ask")}
                />
                <ActionCard
                  title={"Topper's\nNotes"}
                  icon="bookmark"
                  bg={colors.pink}
                  size="short"
                  onPress={() => router.push("/notes")}
                />
              </View>
            </View>

            {isGuest ? (
              <Pressable
                onPress={signOut}
                style={[
                  styles.upsell,
                  { backgroundColor: colors.card, borderColor: colors.lime },
                ]}
              >
                <View style={[styles.upsellIcon, { backgroundColor: colors.lime }]}>
                  <Feather name="zap" size={16} color="#0a0a0a" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.upsellTitle, { color: colors.foreground }]}>
                    Unlock the full E-mate
                  </Text>
                  <Text style={[styles.upsellSub, { color: colors.mutedForeground }]}>
                    Hard mode papers · save chats · personalized notes
                  </Text>
                </View>
                <Feather name="arrow-right" size={18} color={colors.foreground} />
              </Pressable>
            ) : null}

            <View style={styles.historyHead}>
              <Text style={[styles.historyTitle, { color: colors.foreground }]}>
                {isGuest ? "Suggested for you" : "History"}
              </Text>
              <Pressable>
                <Text style={[styles.seeAll, { color: colors.mutedForeground }]}>See all</Text>
              </Pressable>
            </View>

            {(isGuest
              ? [
                  { id: "s1", icon: "message-circle", color: colors.lime, text: "Try: explain photosynthesis like I'm 12" },
                  { id: "s2", icon: "bookmark", color: colors.lavender, text: "Sample: Topper's notes preview" },
                  { id: "s3", icon: "lock", color: colors.pink, text: "Locked: save & re-ask history (sign in)" },
                ]
              : [
                  { id: "h1", icon: "message-circle", color: colors.lime, text: `Quick recap of ${user?.subjects?.[0] ?? "your topics"}` },
                  { id: "h2", icon: "file-text", color: colors.lavender, text: `Mock paper · ${activeMeta.label} · ${user?.goal ?? "30m"}` },
                  { id: "h3", icon: "bookmark", color: colors.pink, text: `Saved: ${user?.subjects?.[1] ?? "Calculus"} master notes` },
                ]
            ).map((h) => (
              <Pressable
                key={h.id}
                style={[styles.historyRow, { backgroundColor: colors.card, borderColor: colors.border }]}
                onPress={() => {
                  if (h.id === "s3") signOut();
                  else router.push("/ask");
                }}
              >
                <View style={[styles.historyIcon, { backgroundColor: h.color }]}>
                  <Feather name={h.icon as any} size={16} color="#0a0a0a" />
                </View>
                <Text style={[styles.historyText, { color: colors.foreground }]} numberOfLines={1}>
                  {h.text}
                </Text>
                <Feather name="more-vertical" size={16} color={colors.mutedForeground} />
              </Pressable>
            ))}
          </ScrollView>

          <MicBar
            onMicPress={() => router.push("/ask?voice=1")}
            onSecondaryPress={() => setView("orb")}
            onClose={() => setView("orb")}
          />
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  contoursWrap: {
    position: "absolute",
    top: -160,
    right: -200,
    alignItems: "center",
    justifyContent: "center",
  },
  contour: {
    position: "absolute",
    borderWidth: 1,
    borderColor: "#ffffff",
  },
  topPillRow: { alignItems: "center", marginTop: 6 },
  pill: { paddingHorizontal: 18, paddingVertical: 8, borderRadius: 16 },
  pillText: {
    fontFamily: "Inter_700Bold",
    fontSize: 13,
    color: "#0a0a0a",
    letterSpacing: 0.2,
  },
  onlineRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginTop: 8,
  },
  onlineDot: { width: 6, height: 6, borderRadius: 3 },
  onlineText: { fontFamily: "Inter_500Medium", fontSize: 12, letterSpacing: 0.3 },
  orbCenter: { flex: 1, alignItems: "center", justifyContent: "center", marginTop: -10 },
  queryWrap: { paddingHorizontal: 36, paddingBottom: 18 },
  queryText: {
    fontFamily: "Outfit_500Medium",
    fontSize: 22,
    lineHeight: 32,
    textAlign: "center",
    letterSpacing: -0.4,
  },
  modeHintRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginBottom: 14,
  },
  modeHintDot: { height: 8, borderRadius: 4 },
  modeHintText: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    marginLeft: 8,
    letterSpacing: 0.3,
  },
  switchView: {
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 110,
  },
  switchViewText: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
    letterSpacing: 0.4,
  },
  menuTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  iconBtn: {
    minWidth: 44,
    height: 44,
    paddingHorizontal: 14,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 6,
  },
  streakWrap: { flexDirection: "row", alignItems: "center", gap: 8 },
  streakDot: { width: 8, height: 8, borderRadius: 4 },
  streakText: { fontFamily: "Inter_700Bold", fontSize: 14 },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontFamily: "Outfit_700Bold",
    fontSize: 16,
    color: "#0a0a0a",
  },
  greet: {
    fontFamily: "Outfit_500Medium",
    fontSize: 16,
    letterSpacing: -0.2,
    opacity: 0.85,
  },
  bigHeading: {
    fontFamily: "Outfit_700Bold",
    fontSize: 38,
    letterSpacing: -1.5,
    lineHeight: 44,
    marginTop: 4,
  },
  contextRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 10,
  },
  contextText: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    letterSpacing: 0.3,
  },
  modeRow: { flexDirection: "row", gap: 8 },
  grid: { flexDirection: "row", gap: 12 },
  upsell: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 20,
    borderWidth: 1,
    marginTop: 18,
  },
  upsellIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  upsellTitle: {
    fontFamily: "Outfit_700Bold",
    fontSize: 15,
    letterSpacing: -0.3,
  },
  upsellSub: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    marginTop: 2,
  },
  historyHead: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 28,
    marginBottom: 12,
  },
  historyTitle: {
    fontFamily: "Outfit_700Bold",
    fontSize: 20,
    letterSpacing: -0.5,
  },
  seeAll: { fontFamily: "Inter_500Medium", fontSize: 13 },
  historyRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 10,
  },
  historyIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  historyText: { flex: 1, fontFamily: "Inter_500Medium", fontSize: 14 },
});
