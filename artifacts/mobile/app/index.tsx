import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import React from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ActionCard } from "@/components/ActionCard";
import { MicBar } from "@/components/MicBar";
import { ModePill } from "@/components/ModePill";
import { NoiseOverlay } from "@/components/NoiseOverlay";
import { Orb } from "@/components/Orb";
import { MODES } from "@/constants/data";
import { useMode } from "@/context/ModeContext";
import { useColors } from "@/hooks/useColors";

export default function Home() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { mode, setMode } = useMode();
  const activeMeta = MODES.find((m) => m.id === mode) ?? MODES[1]!;

  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top + 12;
  const bottomPad = Platform.OS === "web" ? 130 + 34 : 110 + insets.bottom;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* ambient gradient backdrop */}
      <LinearGradient
        colors={["#1a0a2e", "#07050d", "#07050d"]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 0.6 }}
        style={StyleSheet.absoluteFill}
      />
      <View
        pointerEvents="none"
        style={[
          styles.ambientBlob,
          {
            backgroundColor: activeMeta.glow,
            top: -120,
            left: -80,
          },
        ]}
      />
      <View
        pointerEvents="none"
        style={[
          styles.ambientBlob,
          {
            backgroundColor: colors.iris2,
            bottom: 100,
            right: -100,
            opacity: 0.18,
          },
        ]}
      />
      <NoiseOverlay density={120} opacity={0.05} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: topPad,
          paddingHorizontal: 18,
          paddingBottom: bottomPad,
        }}
      >
        {/* top row */}
        <View style={styles.topRow}>
          <View>
            <Text style={[styles.greet, { color: colors.mutedForeground }]}>good evening</Text>
            <Text style={[styles.name, { color: colors.foreground }]}>ready to lock in?</Text>
          </View>
          <Pressable
            style={[styles.iconBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
            hitSlop={8}
          >
            <View style={styles.streakDot} />
            <Text style={[styles.streakText, { color: colors.foreground }]}>14</Text>
          </Pressable>
        </View>

        {/* orb */}
        <View style={styles.orbWrap}>
          <Orb
            size={210}
            glowColor={activeMeta.glow}
            onPress={() => {
              if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            }}
          />
          <Text style={[styles.orbCaption, { color: colors.mutedForeground }]}>
            tap the orb · {activeMeta.tagline.toLowerCase()}
          </Text>
        </View>

        {/* mode selector */}
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>study mode</Text>
        <View style={styles.modeRow}>
          {MODES.map((m) => (
            <ModePill
              key={m.id}
              mode={m}
              active={mode === m.id}
              onPress={() => setMode(m.id)}
            />
          ))}
        </View>

        {/* quick actions */}
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground, marginTop: 28 }]}>
          quick actions
        </Text>
        <View style={styles.grid}>
          <ActionCard
            title="Question Paper"
            subtitle="AI-generated, calibrated to your mode"
            icon="file-text"
            gradient={[colors.iris1, colors.iris4]}
            onPress={() => router.push("/paper")}
          />
          <ActionCard
            title="Topper's Notes"
            subtitle="Curated by AIR <100 students"
            icon="bookmark"
            gradient={[colors.iris3, colors.iris1]}
            onPress={() => router.push("/notes")}
          />
        </View>
        <View style={[styles.grid, { marginTop: 12 }]}>
          <ActionCard
            title="Ask E-mate"
            subtitle="Chat. Voice. Anything you forgot in class."
            icon="message-square"
            gradient={[colors.iris2, colors.iris1]}
            onPress={() => router.push("/ask")}
          />
          <ActionCard
            title="Flashcards"
            subtitle="5-min spaced repetition burst"
            icon="zap"
            gradient={[colors.amber, colors.rose]}
            onPress={() => router.push("/ask")}
          />
        </View>

        {/* today plan */}
        <View style={[styles.planCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <View style={[styles.dot, { backgroundColor: activeMeta.glow }]} />
            <Text style={[styles.planLabel, { color: colors.mutedForeground }]}>today's plan</Text>
          </View>
          <Text style={[styles.planText, { color: colors.foreground }]}>
            3 chapters · 1 mock paper · 20 flashcards
          </Text>
          <View style={styles.progressTrack}>
            <LinearGradient
              colors={activeMeta.gradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.progressFill, { width: "62%" }]}
            />
          </View>
          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <Text style={[styles.planMeta, { color: colors.mutedForeground }]}>62% done</Text>
            <Text style={[styles.planMeta, { color: colors.mutedForeground }]}>1h 24m left</Text>
          </View>
        </View>

        <Pressable
          onPress={() => router.push("/paper")}
          style={({ pressed }) => [styles.cta, { opacity: pressed ? 0.92 : 1 }]}
        >
          <LinearGradient
            colors={activeMeta.gradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.ctaInner, { shadowColor: activeMeta.glow }]}
          >
            <Feather name="zap" size={18} color="#fff" />
            <Text style={styles.ctaText}>start a {activeMeta.label.toLowerCase()} session</Text>
          </LinearGradient>
        </Pressable>
      </ScrollView>

      <MicBar />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  ambientBlob: {
    position: "absolute",
    width: 280,
    height: 280,
    borderRadius: 200,
    opacity: 0.25,
    transform: [{ scale: 1.5 }],
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  greet: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    letterSpacing: 0.3,
  },
  name: {
    fontFamily: "Inter_700Bold",
    fontSize: 24,
    letterSpacing: -0.5,
    marginTop: 2,
  },
  iconBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    height: 38,
    borderRadius: 14,
    borderWidth: 1,
  },
  streakDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#fb7185",
  },
  streakText: {
    fontFamily: "Inter_700Bold",
    fontSize: 14,
  },
  orbWrap: {
    alignItems: "center",
    marginTop: 8,
    marginBottom: 8,
  },
  orbCaption: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    marginTop: -8,
    letterSpacing: 0.3,
  },
  sectionLabel: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 11,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    marginBottom: 10,
    marginTop: 16,
  },
  modeRow: {
    flexDirection: "row",
    gap: 8,
  },
  grid: {
    flexDirection: "row",
    gap: 12,
  },
  planCard: {
    marginTop: 22,
    padding: 18,
    borderRadius: 22,
    borderWidth: 1,
    gap: 10,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  planLabel: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 11,
    letterSpacing: 1.2,
    textTransform: "uppercase",
  },
  planText: {
    fontFamily: "Inter_700Bold",
    fontSize: 17,
    letterSpacing: -0.3,
  },
  progressTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: "rgba(255,255,255,0.08)",
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 4,
  },
  planMeta: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
  },
  cta: {
    marginTop: 18,
  },
  ctaInner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 56,
    borderRadius: 18,
    shadowOpacity: 0.6,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 0 },
    elevation: 10,
  },
  ctaText: {
    fontFamily: "Inter_700Bold",
    fontSize: 16,
    color: "#fff",
    letterSpacing: -0.2,
  },
});
