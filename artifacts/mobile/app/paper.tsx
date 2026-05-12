import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import React, { useMemo, useState } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";

import { Header } from "@/components/Header";
import { ModePill } from "@/components/ModePill";
import { NoiseOverlay } from "@/components/NoiseOverlay";
import { DURATIONS, MODES, generateQuestions } from "@/constants/data";
import { userPickedSubjects } from "@/constants/catalog";
import { useMode } from "@/context/ModeContext";
import { useTheme } from "@/context/ThemeContext";
import { useUser } from "@/context/UserContext";
import { useColors } from "@/hooks/useColors";

export default function PaperScreen() {
  const colors = useColors();
  const { mode, setMode } = useMode();
  const { resolved } = useTheme();
  const { user, isGuest } = useUser();
  const params = useLocalSearchParams<{ promptUpgrade?: string }>();

  const visibleSubjects = useMemo(() => userPickedSubjects(user), [user]);

  const [subjectId, setSubjectId] = useState<string>(visibleSubjects[0]?.id ?? "math");
  const [duration, setDuration] = useState<number>(60);
  const [generated, setGenerated] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [showLock, setShowLock] = useState(params?.promptUpgrade === "1");
  const [chapter, setChapter] = useState<string | null>(null);

  const subject =
    visibleSubjects.find((s) => s.id === subjectId) ?? visibleSubjects[0]!;
  const modeMeta = MODES.find((m) => m.id === mode)!;
  const hardLocked = isGuest && mode === "hard";
  const questions = generated && !hardLocked ? generateQuestions(subject.id, mode, duration) : [];
  const totalMarks = questions.reduce((sum, q) => sum + q.marks, 0);

  const handleGenerate = () => {
    if (hardLocked) {
      setShowLock(true);
      if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      return;
    }
    if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setGenerated(false);
    setGenerating(true);
    setTimeout(() => {
      setGenerating(false);
      setGenerated(true);
    }, 1100);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <LinearGradient
        colors={[
          modeMeta.glow + (resolved === "dark" ? "30" : "15"),
          resolved === "dark" ? "#07050d" : "#f8f9fa",
          resolved === "dark" ? "#07050d" : "#f8f9fa",
        ]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 0.5 }}
        style={StyleSheet.absoluteFill}
      />
      <NoiseOverlay density={100} opacity={0.05} />

      <Header title="Question Paper" subtitle={`${modeMeta.emoji} ${modeMeta.label} · AI generated`} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 80 }}
      >
        {/* subject picker */}
        <Text style={[styles.section, { color: colors.mutedForeground }]}>subject</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 8, paddingRight: 16 }}
        >
          {visibleSubjects.map((s) => {
            const active = subjectId === s.id;
            return (
              <Pressable
                key={s.id}
                onPress={() => {
                  if (Platform.OS !== "web") Haptics.selectionAsync();
                  setSubjectId(s.id);
                  setGenerated(false);
                }}
              >
                {active ? (
                  <LinearGradient
                    colors={s.gradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={[styles.subjectChip, { shadowColor: s.color, shadowOpacity: 0.55, shadowRadius: 12 }]}
                  >
                    <Text style={[styles.subjectText, { color: "#fff" }]}>{s.name}</Text>
                  </LinearGradient>
                ) : (
                  <View
                    style={[
                      styles.subjectChip,
                      { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
                    ]}
                  >
                    <View style={[styles.subjectDot, { backgroundColor: s.color }]} />
                    <Text style={[styles.subjectText, { color: colors.foreground }]}>{s.name}</Text>
                  </View>
                )}
              </Pressable>
            );
          })}
        </ScrollView>

        {/* dynamic chapters from selected subject */}
        {subject.chapters.length > 0 && (
          <View style={{ marginTop: 18 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Text style={[styles.section, { color: colors.mutedForeground, marginTop: 0 }]}>
                chapter focus
              </Text>
              {subject.weightage ? (
                <Text style={[styles.weightInline, { color: subject.color }]}>
                  · {subject.weightage}
                </Text>
              ) : null}
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 8, paddingRight: 16, paddingTop: 4 }}
            >
              <Pressable
                onPress={() => {
                  if (Platform.OS !== "web") Haptics.selectionAsync();
                  setChapter(null);
                  setGenerated(false);
                }}
                style={[
                  styles.chapPill,
                  {
                    backgroundColor: chapter === null ? subject.color : colors.card,
                    borderColor: chapter === null ? subject.color : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.chapPillText,
                    { color: chapter === null ? "#fff" : colors.foreground },
                  ]}
                >
                  All chapters
                </Text>
              </Pressable>
              {subject.chapters.map((ch) => {
                const active = chapter === ch;
                return (
                  <Pressable
                    key={ch}
                    onPress={() => {
                      if (Platform.OS !== "web") Haptics.selectionAsync();
                      setChapter(active ? null : ch);
                      setGenerated(false);
                    }}
                    style={[
                      styles.chapPill,
                      {
                        backgroundColor: active ? subject.color : colors.card,
                        borderColor: active ? subject.color : colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.chapPillText,
                        { color: active ? "#fff" : colors.foreground },
                      ]}
                    >
                      {ch}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        )}

        {/* duration */}
        <Text style={[styles.section, { color: colors.mutedForeground, marginTop: 22 }]}>duration</Text>
        <View style={styles.durationRow}>
          {DURATIONS.map((d) => {
            const active = duration === d.mins;
            return (
              <Pressable
                key={d.mins}
                onPress={() => {
                  if (Platform.OS !== "web") Haptics.selectionAsync();
                  setDuration(d.mins);
                  setGenerated(false);
                }}
                style={[
                  styles.durChip,
                  {
                    backgroundColor: active ? colors.foreground : colors.card,
                    borderColor: active ? colors.foreground : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.durText,
                    { color: active ? colors.background : colors.foreground },
                  ]}
                >
                  {d.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* mode pills compact */}
        <Text style={[styles.section, { color: colors.mutedForeground, marginTop: 22 }]}>difficulty</Text>
        <View style={{ flexDirection: "row", gap: 8 }}>
          {MODES.map((m) => (
            <ModePill
              key={m.id}
              mode={m}
              active={mode === m.id}
              onPress={() => {
                setMode(m.id);
                setGenerated(false);
              }}
            />
          ))}
        </View>

        {hardLocked && showLock ? (
          <Animated.View
            entering={FadeIn.duration(300)}
            style={[
              styles.lockCard,
              { backgroundColor: colors.card, borderColor: colors.lime },
            ]}
          >
            <View style={[styles.lockIcon, { backgroundColor: colors.lime }]}>
              <Feather name="lock" size={18} color="#0a0a0a" />
            </View>
            <Text style={[styles.lockTitle, { color: colors.foreground }]}>
              Hard mode papers are premium 💀
            </Text>
            <Text style={[styles.lockSub, { color: colors.mutedForeground }]}>
              PYQ-tagged JEE/NEET/UPSC papers, full timed mode and saved attempts
              are unlocked when you sign in. Easy and Medium are free.
            </Text>
            <View style={styles.lockBtnRow}>
              <Pressable
                onPress={() => {
                  setMode("medium");
                  setShowLock(false);
                }}
                style={[styles.lockBtnGhost, { borderColor: colors.border }]}
              >
                <Text style={[styles.lockBtnGhostText, { color: colors.foreground }]}>
                  Try Medium instead
                </Text>
              </Pressable>
              <Pressable
                onPress={() => router.push("/login")}
                style={[styles.lockBtnPrimary, { backgroundColor: colors.lime }]}
              >
                <Text style={styles.lockBtnPrimaryText}>Sign in to unlock</Text>
                <Feather name="arrow-right" size={14} color="#0a0a0a" />
              </Pressable>
            </View>
          </Animated.View>
        ) : null}

        {/* generate */}
        <Pressable onPress={handleGenerate} style={{ marginTop: 24 }}>
          <LinearGradient
            colors={modeMeta.gradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.cta, { shadowColor: modeMeta.glow }]}
          >
            <Feather name={generating ? "loader" : "zap"} size={18} color="#fff" />
            <Text style={styles.ctaText}>
              {generating ? "Generating…" : generated ? "Regenerate" : "Generate Paper"}
            </Text>
          </LinearGradient>
        </Pressable>

        {generating && (
          <View style={[styles.loadingCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.skel}>
              <View style={[styles.skelLine, { backgroundColor: colors.border, width: "70%" }]} />
              <View style={[styles.skelLine, { backgroundColor: colors.border, width: "90%" }]} />
              <View style={[styles.skelLine, { backgroundColor: colors.border, width: "50%" }]} />
            </View>
            <Text style={[styles.loadingText, { color: colors.mutedForeground }]}>
              calibrating to {modeMeta.label.toLowerCase()} mode…
            </Text>
          </View>
        )}

        {generated && questions.length > 0 && (
          <Animated.View entering={FadeIn.duration(400)}>
            {/* paper header */}
            <LinearGradient
              colors={subject.gradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.paperHead}
            >
              <Text style={styles.paperHeadTitle}>
                {subject.name}
                {chapter ? ` · ${chapter}` : ""}
              </Text>
              <View style={styles.paperHeadRow}>
                <View style={styles.metaPill}>
                  <Feather name="clock" size={12} color="#fff" />
                  <Text style={styles.metaText}>{duration} min</Text>
                </View>
                <View style={styles.metaPill}>
                  <Text style={styles.metaText}>{modeMeta.emoji} {modeMeta.label}</Text>
                </View>
                <View style={styles.metaPill}>
                  <Feather name="award" size={12} color="#fff" />
                  <Text style={styles.metaText}>{totalMarks} marks</Text>
                </View>
              </View>
            </LinearGradient>

            {/* questions */}
            {questions.map((q, idx) => (
              <Animated.View
                key={idx}
                entering={FadeInDown.delay(idx * 60).duration(380)}
                style={[styles.qCard, { backgroundColor: colors.card, borderColor: colors.border }]}
              >
                <View style={styles.qTopRow}>
                  <View style={[styles.qNum, { backgroundColor: subject.color + "22" }]}>
                    <Text style={[styles.qNumText, { color: subject.color }]}>Q{idx + 1}</Text>
                  </View>
                  <View style={{ flexDirection: "row", gap: 6 }}>
                    {q.pyq && (
                      <View style={[styles.tag, { backgroundColor: colors.iris3 + "22" }]}>
                        <Text style={[styles.tagText, { color: colors.iris3 }]}>{q.pyq}</Text>
                      </View>
                    )}
                    <View style={[styles.tag, { backgroundColor: colors.muted }]}>
                      <Text style={[styles.tagText, { color: colors.mutedForeground }]}>
                        {q.type} · {q.marks}m
                      </Text>
                    </View>
                  </View>
                </View>
                <Text style={[styles.qText, { color: colors.foreground }]}>{q.q}</Text>
              </Animated.View>
            ))}

            <View style={styles.footerActions}>
              <Pressable
                style={[styles.smallBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
              >
                <Feather name="download" size={16} color={colors.foreground} />
                <Text style={[styles.smallBtnText, { color: colors.foreground }]}>Save PDF</Text>
              </Pressable>
              <Pressable
                style={[styles.smallBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
              >
                <Feather name="check-circle" size={16} color={colors.foreground} />
                <Text style={[styles.smallBtnText, { color: colors.foreground }]}>Mark Done</Text>
              </Pressable>
            </View>
          </Animated.View>
        )}

        {!generated && !generating && (
          <View style={[styles.emptyCard, { borderColor: colors.border }]}>
            <Feather name="file-text" size={28} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>your paper appears here</Text>
            <Text style={[styles.emptySub, { color: colors.mutedForeground }]}>
              pick subject + duration, then hit generate. {modeMeta.id === "hard" ? "hard mode pulls from real PYQs." : "calibrated to your selected difficulty."}
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  section: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 11,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    marginBottom: 10,
    marginTop: 4,
  },
  subjectChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 16,
    height: 42,
    borderRadius: 14,
  },
  subjectDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  subjectText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
  },
  chapPill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  chapPillText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
  },
  weightInline: {
    fontFamily: "Inter_700Bold",
    fontSize: 11,
    letterSpacing: 0.5,
  },
  durationRow: {
    flexDirection: "row",
    gap: 8,
  },
  durChip: {
    flex: 1,
    height: 46,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  durText: {
    fontFamily: "Inter_700Bold",
    fontSize: 15,
  },
  cta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 56,
    borderRadius: 18,
    shadowOpacity: 0.55,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 0 },
    elevation: 8,
  },
  ctaText: {
    fontFamily: "Inter_700Bold",
    fontSize: 16,
    color: "#fff",
    letterSpacing: -0.2,
  },
  loadingCard: {
    marginTop: 18,
    padding: 18,
    borderRadius: 18,
    borderWidth: 1,
  },
  skel: { gap: 10 },
  skelLine: { height: 12, borderRadius: 6 },
  loadingText: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    marginTop: 14,
  },
  paperHead: {
    marginTop: 22,
    padding: 18,
    borderRadius: 20,
  },
  paperHeadTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 22,
    color: "#fff",
    letterSpacing: -0.5,
  },
  paperHeadRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 10,
    flexWrap: "wrap",
  },
  metaPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    backgroundColor: "rgba(0,0,0,0.25)",
  },
  metaText: {
    color: "#fff",
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
  },
  qCard: {
    marginTop: 12,
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
  },
  qTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  qNum: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  qNumText: {
    fontFamily: "Inter_700Bold",
    fontSize: 12,
    letterSpacing: 0.5,
  },
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  tagText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 11,
  },
  qText: {
    fontFamily: "Inter_500Medium",
    fontSize: 15,
    lineHeight: 22,
    letterSpacing: -0.1,
  },
  footerActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 16,
  },
  smallBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    height: 46,
    borderRadius: 14,
    borderWidth: 1,
  },
  smallBtnText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
  },
  emptyCard: {
    marginTop: 30,
    padding: 28,
    borderRadius: 20,
    borderWidth: 1,
    borderStyle: "dashed",
    alignItems: "center",
    gap: 8,
  },
  emptyTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 16,
    marginTop: 4,
  },
  emptySub: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    textAlign: "center",
    lineHeight: 19,
  },
  lockCard: {
    marginTop: 22,
    padding: 18,
    borderRadius: 22,
    borderWidth: 1,
  },
  lockIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  lockTitle: {
    fontFamily: "Outfit_700Bold",
    fontSize: 18,
    letterSpacing: -0.5,
  },
  lockSub: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    lineHeight: 19,
    marginTop: 6,
  },
  lockBtnRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 14,
  },
  lockBtnGhost: {
    flex: 1,
    height: 42,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  lockBtnGhostText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
  },
  lockBtnPrimary: {
    flex: 1,
    height: 42,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  lockBtnPrimaryText: {
    fontFamily: "Inter_700Bold",
    fontSize: 13,
    color: "#0a0a0a",
  },
});
