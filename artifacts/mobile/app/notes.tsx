import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { Header } from "@/components/Header";
import { NoiseOverlay } from "@/components/NoiseOverlay";
import { SUBJECTS, TOPPERS_NOTES } from "@/constants/data";
import { useColors } from "@/hooks/useColors";

export default function NotesScreen() {
  const colors = useColors();
  const [filter, setFilter] = useState<string | null>(null);
  const filtered = filter ? TOPPERS_NOTES.filter((n) => n.subjectId === filter) : TOPPERS_NOTES;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <LinearGradient
        colors={["#1a0a2e", "#07050d", "#07050d"]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 0.5 }}
        style={StyleSheet.absoluteFill}
      />
      <NoiseOverlay density={100} opacity={0.05} />

      <Header title="Topper's Notes" subtitle={`${TOPPERS_NOTES.length} curated drops`} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 80 }}
      >
        {/* filter row */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 8, paddingRight: 16, paddingVertical: 4 }}
        >
          <Pressable
            onPress={() => setFilter(null)}
            style={[
              styles.filterChip,
              {
                backgroundColor: filter === null ? colors.foreground : colors.card,
                borderColor: filter === null ? colors.foreground : colors.border,
              },
            ]}
          >
            <Text
              style={[
                styles.filterText,
                { color: filter === null ? colors.background : colors.foreground },
              ]}
            >
              All
            </Text>
          </Pressable>
          {SUBJECTS.map((s) => {
            const active = filter === s.id;
            return (
              <Pressable
                key={s.id}
                onPress={() => setFilter(active ? null : s.id)}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: active ? s.color : colors.card,
                    borderColor: active ? s.color : colors.border,
                  },
                ]}
              >
                <View
                  style={[
                    styles.filterDot,
                    { backgroundColor: active ? "#fff" : s.color },
                  ]}
                />
                <Text
                  style={[styles.filterText, { color: active ? "#fff" : colors.foreground }]}
                >
                  {s.short}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* featured */}
        <View style={[styles.featured, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <LinearGradient
            colors={["#a855f7", "#ec4899", "#06b6d4"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.featuredGlow]}
          />
          <Text style={[styles.featuredKicker, { color: colors.iris1 }]}>FEATURED · THIS WEEK</Text>
          <Text style={[styles.featuredTitle, { color: colors.foreground }]}>
            JEE Advanced 2025 — last 30 days plan
          </Text>
          <Text style={[styles.featuredSub, { color: colors.mutedForeground }]}>
            6 toppers · 18 chapters · highlight-driven, no fluff
          </Text>
          <View style={{ flexDirection: "row", marginTop: 14, alignItems: "center" }}>
            <View style={styles.avatarStack}>
              {["#a855f7", "#06b6d4", "#ec4899", "#a3e635"].map((c, i) => (
                <View
                  key={i}
                  style={[
                    styles.avatar,
                    { backgroundColor: c, marginLeft: i === 0 ? 0 : -10, borderColor: colors.card },
                  ]}
                />
              ))}
            </View>
            <Text style={[styles.featuredMeta, { color: colors.mutedForeground }]}>
              ★ 4.9 · 12.4k saves
            </Text>
          </View>
        </View>

        {/* cards */}
        <Text style={[styles.section, { color: colors.mutedForeground }]}>all notes</Text>
        {filtered.map((n) => {
          const subject = SUBJECTS.find((s) => s.id === n.subjectId)!;
          return (
            <Pressable key={n.id}>
              <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <LinearGradient
                  colors={[subject.color + "20", "transparent"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0.5 }}
                  style={StyleSheet.absoluteFill}
                />
                <View style={styles.cardRow}>
                  <LinearGradient
                    colors={subject.gradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.cardIcon}
                  >
                    <Feather name="book" size={22} color="#fff" />
                  </LinearGradient>
                  <View style={{ flex: 1 }}>
                    <View style={styles.subjectTagRow}>
                      <View style={[styles.subjectTag, { backgroundColor: subject.color + "22" }]}>
                        <Text style={[styles.subjectTagText, { color: subject.color }]}>
                          {subject.name}
                        </Text>
                      </View>
                      <Text style={[styles.pages, { color: colors.mutedForeground }]}>
                        {n.pages}p
                      </Text>
                    </View>
                    <Text style={[styles.cardTitle, { color: colors.foreground }]}>{n.title}</Text>
                    <View style={styles.cardMetaRow}>
                      <View style={styles.cardMetaItem}>
                        <Feather name="user" size={12} color={colors.mutedForeground} />
                        <Text style={[styles.cardMetaText, { color: colors.mutedForeground }]}>
                          {n.topper}
                        </Text>
                      </View>
                      <View style={[styles.rankPill, { backgroundColor: colors.iris1 + "22" }]}>
                        <Text style={[styles.rankPillText, { color: colors.iris1 }]}>
                          {n.rank}
                        </Text>
                      </View>
                      <View style={styles.cardMetaItem}>
                        <Feather name="star" size={12} color={colors.amber} />
                        <Text style={[styles.cardMetaText, { color: colors.mutedForeground }]}>
                          {n.rating}
                        </Text>
                      </View>
                    </View>
                  </View>
                  <Feather name="bookmark" size={18} color={colors.mutedForeground} />
                </View>
              </View>
            </Pressable>
          );
        })}

        {filtered.length === 0 && (
          <View style={[styles.empty, { borderColor: colors.border }]}>
            <Feather name="inbox" size={28} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              no notes for this subject yet
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  filterChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    height: 36,
    borderRadius: 12,
    borderWidth: 1,
  },
  filterDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  filterText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
  },
  featured: {
    marginTop: 18,
    padding: 20,
    borderRadius: 22,
    borderWidth: 1,
    overflow: "hidden",
  },
  featuredGlow: {
    position: "absolute",
    top: -80,
    right: -80,
    width: 200,
    height: 200,
    borderRadius: 100,
    opacity: 0.25,
  },
  featuredKicker: {
    fontFamily: "Inter_700Bold",
    fontSize: 10,
    letterSpacing: 1.5,
  },
  featuredTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 22,
    letterSpacing: -0.5,
    marginTop: 6,
    lineHeight: 28,
  },
  featuredSub: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    marginTop: 6,
    lineHeight: 18,
  },
  avatarStack: {
    flexDirection: "row",
    marginRight: 12,
  },
  avatar: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
  },
  featuredMeta: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
  },
  section: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 11,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    marginTop: 24,
    marginBottom: 10,
  },
  card: {
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    marginBottom: 12,
    overflow: "hidden",
  },
  cardRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  cardIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  subjectTagRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  subjectTag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  subjectTagText: {
    fontFamily: "Inter_700Bold",
    fontSize: 10,
    letterSpacing: 0.5,
  },
  pages: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
  },
  cardTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 15,
    letterSpacing: -0.2,
    lineHeight: 20,
  },
  cardMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 8,
  },
  cardMetaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  cardMetaText: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
  },
  rankPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  rankPillText: {
    fontFamily: "Inter_700Bold",
    fontSize: 10,
    letterSpacing: 0.4,
  },
  empty: {
    marginTop: 40,
    padding: 30,
    borderRadius: 20,
    borderWidth: 1,
    borderStyle: "dashed",
    alignItems: "center",
    gap: 10,
  },
  emptyText: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
  },
});
