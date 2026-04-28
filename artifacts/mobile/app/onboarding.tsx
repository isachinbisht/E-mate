import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, { FadeIn, FadeInRight, FadeInUp } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useUser, type StudyTrack } from "@/context/UserContext";
import { useColors } from "@/hooks/useColors";
import {
  BOARD_OPTIONS,
  CLASS_OPTIONS,
  GOAL_OPTIONS,
  TRACKS,
} from "@/constants/onboarding";
import { getSubjectOptionsFor } from "@/constants/catalog";

const STEPS = ["Track", "Year", "Stream", "Subjects", "Goal"] as const;

export default function OnboardingScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, updateProfile } = useUser();
  const [step, setStep] = useState(0);
  const [track, setTrack] = useState<StudyTrack | undefined>(undefined);
  const [classLevel, setClassLevel] = useState<string | undefined>(undefined);
  const [board, setBoard] = useState<string | undefined>(undefined);
  const [subjects, setSubjects] = useState<string[]>([]);
  const [goal, setGoal] = useState<string | undefined>(undefined);
  const [busy, setBusy] = useState(false);

  const topPad = Platform.OS === "web" ? Math.max(insets.top, 24) : insets.top + 12;

  const trackMeta = useMemo(() => TRACKS.find((t) => t.id === track), [track]);

  const dynamicSubjects = useMemo(
    () => (track ? getSubjectOptionsFor({ track, classLevel, board }) : []),
    [track, classLevel, board],
  );

  const canNext = (() => {
    if (step === 0) return !!track;
    if (step === 1) return !!classLevel;
    if (step === 2) return !!board;
    if (step === 3) return subjects.length > 0;
    if (step === 4) return !!goal;
    return false;
  })();

  const haptic = () => {
    if (Platform.OS !== "web") Haptics.selectionAsync();
  };

  const next = async () => {
    if (!canNext) return;
    haptic();
    if (step < STEPS.length - 1) {
      setStep((s) => s + 1);
      return;
    }
    setBusy(true);
    await updateProfile({
      track,
      classLevel,
      board,
      subjects,
      goal,
      course: trackMeta?.label,
      onboarded: true,
    });
    router.replace("/");
  };

  const back = () => {
    if (step === 0) {
      router.back();
      return;
    }
    haptic();
    setStep((s) => s - 1);
  };

  const skip = async () => {
    setBusy(true);
    await updateProfile({ onboarded: true });
    router.replace("/");
  };

  const toggleSubject = (s: string) => {
    haptic();
    setSubjects((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.headerRow, { paddingTop: topPad }]}>
        <Pressable onPress={back} style={[styles.iconBtn, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Feather name="chevron-left" size={20} color={colors.foreground} />
        </Pressable>
        <View style={styles.progressBar}>
          {STEPS.map((_, i) => (
            <View
              key={i}
              style={[
                styles.progressDot,
                {
                  flex: i === step ? 2 : 1,
                  backgroundColor: i <= step ? colors.lime : colors.border,
                },
              ]}
            />
          ))}
        </View>
        <Pressable onPress={skip}>
          <Text style={[styles.skipText, { color: colors.mutedForeground }]}>Skip</Text>
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 140 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Animated.View entering={FadeInUp.duration(400)} style={{ marginTop: 18 }}>
          <Text style={[styles.greet, { color: colors.mutedForeground }]}>
            {user?.isGuest ? "Hey there 👋" : `hey ${user?.name?.split(" ")[0] ?? "friend"} 👋`}
          </Text>
          <Text style={[styles.heading, { color: colors.foreground }]}>
            {step === 0 && "what are you\nstudying for?"}
            {step === 1 && (track === "school" ? "which class\nare you in?" : track === "college" ? "which year\nof college?" : "what's your\ncurrent stage?")}
            {step === 2 && (track === "school" ? "which board\ndo you follow?" : track === "college" ? "what stream?" : "what's your\nsetup?")}
            {step === 3 && "pick the subjects\nyou care about"}
            {step === 4 && "how long can you\nstudy daily?"}
          </Text>
          <Text style={[styles.sub, { color: colors.mutedForeground }]}>
            {step === 0 && "we'll personalize question papers, notes and chats around this."}
            {step === 1 && "this fixes the syllabus depth E-mate uses."}
            {step === 2 && "we'll match notes and PYQs to your context."}
            {step === 3 && "tap as many as you want — change anytime."}
            {step === 4 && "we'll plan today's session around this."}
          </Text>
        </Animated.View>

        <Animated.View key={step} entering={FadeInRight.duration(350)} style={{ marginTop: 24 }}>
          {step === 0 && (
            <View style={styles.gridCol}>
              {TRACKS.map((t) => {
                const active = track === t.id;
                return (
                  <Pressable
                    key={t.id}
                    onPress={() => {
                      haptic();
                      setTrack(t.id);
                      setClassLevel(undefined);
                      setBoard(undefined);
                      setSubjects([]);
                    }}
                    style={[
                      styles.trackCard,
                      {
                        backgroundColor: active ? colors.lime : colors.card,
                        borderColor: active ? colors.lime : colors.border,
                      },
                    ]}
                  >
                    <Text style={styles.trackEmoji}>{t.emoji}</Text>
                    <View style={{ flex: 1 }}>
                      <Text
                        style={[
                          styles.trackLabel,
                          { color: active ? "#0a0a0a" : colors.foreground },
                        ]}
                      >
                        {t.label}
                      </Text>
                      <Text
                        style={[
                          styles.trackHint,
                          { color: active ? "#0a0a0a" : colors.mutedForeground, opacity: active ? 0.65 : 1 },
                        ]}
                      >
                        {t.hint}
                      </Text>
                    </View>
                    {active ? <Feather name="check-circle" size={18} color="#0a0a0a" /> : null}
                  </Pressable>
                );
              })}
            </View>
          )}

          {step === 1 && track && (
            <View style={styles.chipWrap}>
              {CLASS_OPTIONS[track].map((c) => (
                <Chip
                  key={c}
                  label={c}
                  active={classLevel === c}
                  onPress={() => {
                    haptic();
                    setClassLevel(c);
                  }}
                  colors={colors}
                />
              ))}
            </View>
          )}

          {step === 2 && track && (
            <View style={styles.chipWrap}>
              {BOARD_OPTIONS[track].map((b) => (
                <Chip
                  key={b}
                  label={b}
                  active={board === b}
                  onPress={() => {
                    haptic();
                    setBoard(b);
                  }}
                  colors={colors}
                />
              ))}
            </View>
          )}

          {step === 3 && track && (
            <View>
              <Text style={[styles.contextLine, { color: colors.mutedForeground }]}>
                {classLevel && board
                  ? `for ${classLevel} · ${board}`
                  : classLevel
                    ? `for ${classLevel}`
                    : null}
              </Text>
              <View style={styles.chipWrap}>
                {dynamicSubjects.map((s) => (
                  <Chip
                    key={s}
                    label={s}
                    active={subjects.includes(s)}
                    onPress={() => toggleSubject(s)}
                    colors={colors}
                  />
                ))}
              </View>
            </View>
          )}

          {step === 4 && (
            <View style={styles.gridCol}>
              {GOAL_OPTIONS.map((g) => {
                const active = goal === g.id;
                return (
                  <Pressable
                    key={g.id}
                    onPress={() => {
                      haptic();
                      setGoal(g.id);
                    }}
                    style={[
                      styles.goalCard,
                      {
                        backgroundColor: active ? colors.lime : colors.card,
                        borderColor: active ? colors.lime : colors.border,
                      },
                    ]}
                  >
                    <Text style={styles.goalEmoji}>{g.emoji}</Text>
                    <Text
                      style={[
                        styles.goalLabel,
                        { color: active ? "#0a0a0a" : colors.foreground },
                      ]}
                    >
                      {g.label}
                    </Text>
                    <Text
                      style={[
                        styles.goalHint,
                        { color: active ? "#0a0a0a" : colors.mutedForeground, opacity: active ? 0.7 : 1 },
                      ]}
                    >
                      / day
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          )}
        </Animated.View>
      </ScrollView>

      <Animated.View
        entering={FadeIn.duration(300)}
        style={[styles.footer, { paddingBottom: Platform.OS === "web" ? 24 : insets.bottom + 12 }]}
      >
        <Pressable
          onPress={next}
          disabled={!canNext || busy}
          style={({ pressed }) => [
            styles.cta,
            {
              backgroundColor: canNext ? colors.lime : colors.card,
              opacity: pressed ? 0.9 : 1,
            },
          ]}
        >
          <Text
            style={[
              styles.ctaText,
              { color: canNext ? "#0a0a0a" : colors.mutedForeground },
            ]}
          >
            {step === STEPS.length - 1 ? "Finish setup" : "Continue"}
          </Text>
          <Feather
            name="arrow-right"
            size={18}
            color={canNext ? "#0a0a0a" : colors.mutedForeground}
          />
        </Pressable>
      </Animated.View>
    </View>
  );
}

function Chip({
  label,
  active,
  onPress,
  colors,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
  colors: any;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        {
          backgroundColor: active ? colors.lime : colors.card,
          borderColor: active ? colors.lime : colors.border,
        },
      ]}
    >
      <Text
        style={[
          styles.chipText,
          { color: active ? "#0a0a0a" : colors.foreground },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    gap: 12,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  progressBar: {
    flex: 1,
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
  },
  progressDot: {
    height: 6,
    borderRadius: 3,
  },
  skipText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
  },
  greet: {
    fontFamily: "Inter_500Medium",
    fontSize: 14,
  },
  heading: {
    fontFamily: "Outfit_700Bold",
    fontSize: 34,
    letterSpacing: -1.4,
    lineHeight: 40,
    marginTop: 6,
  },
  sub: {
    fontFamily: "Inter_500Medium",
    fontSize: 14,
    lineHeight: 20,
    marginTop: 12,
  },
  gridCol: {
    gap: 10,
  },
  trackCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
  },
  trackEmoji: {
    fontSize: 26,
  },
  trackLabel: {
    fontFamily: "Outfit_700Bold",
    fontSize: 17,
    letterSpacing: -0.4,
  },
  trackHint: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    marginTop: 2,
  },
  chipWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  contextLine: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    marginBottom: 12,
    letterSpacing: 0.3,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1,
  },
  chipText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
  },
  goalCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 18,
    borderRadius: 20,
    borderWidth: 1,
  },
  goalEmoji: {
    fontSize: 26,
  },
  goalLabel: {
    fontFamily: "Outfit_700Bold",
    fontSize: 22,
    letterSpacing: -0.6,
  },
  goalHint: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
  },
  footer: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 24,
    paddingTop: 12,
  },
  cta: {
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
  },
  ctaText: {
    fontFamily: "Outfit_700Bold",
    fontSize: 17,
    letterSpacing: -0.3,
  },
});
