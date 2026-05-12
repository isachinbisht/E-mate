import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { Header } from "@/components/Header";
import { NoiseOverlay } from "@/components/NoiseOverlay";
import { TOPPERS_NOTES } from "@/constants/data";
import { userPickedSubjects, type SubjectDef } from "@/constants/catalog";
import { useUser } from "@/context/UserContext";
import { useTheme } from "@/context/ThemeContext";
import { useColors } from "@/hooks/useColors";

export default function NotesScreen() {
  const colors = useColors();
  const { user, isGuest } = useUser();
  const { resolved } = useTheme();
  const [filter, setFilter] = useState<string | null>(null);

  const visibleSubjects = useMemo<SubjectDef[]>(() => userPickedSubjects(user), [user]);
  const subjectIds = useMemo(() => visibleSubjects.map((s) => s.id), [visibleSubjects]);
  const activeSubject = useMemo(
    () => (filter ? visibleSubjects.find((s) => s.id === filter) : null),
    [filter, visibleSubjects],
  );

  const baseNotes = useMemo(() => {
    const list = subjectIds.length
      ? TOPPERS_NOTES.filter((n) => subjectIds.includes(n.subjectId))
      : TOPPERS_NOTES;
    return list.length ? list : TOPPERS_NOTES;
  }, [subjectIds]);
  const guestVisible = isGuest ? baseNotes.slice(0, 2) : baseNotes;
  const filtered = filter ? guestVisible.filter((n) => n.subjectId === filter) : guestVisible;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <LinearGradient
        colors={[
          resolved === "dark" ? "#1a0a2e" : "#f5f0fb",
          resolved === "dark" ? "#07050d" : "#fafafa",
          resolved === "dark" ? "#07050d" : "#fafafa",
        ]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 0.5 }}
        style={StyleSheet.absoluteFill}
      />
      <NoiseOverlay density={100} opacity={0.05} />

      <Header
        title="Topper's Notes"
        subtitle={
          isGuest
            ? `${guestVisible.length} free preview · sign in for full library`
            : user?.subjects?.length
              ? `tuned for ${user.subjects.slice(0, 3).join(" · ")}`
              : `${baseNotes.length} curated drops`
        }
      />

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
          {visibleSubjects.map((s) => {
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

        {/* dynamic chapters for active subject */}
        {activeSubject && activeSubject.chapters.length > 0 && (
          <View style={{ marginTop: 18 }}>
            <View style={styles.chapterHead}>
              <Text style={[styles.chapterTitle, { color: colors.foreground }]}>
                {activeSubject.name} · chapters
              </Text>
              {activeSubject.weightage ? (
                <View style={[styles.weightagePill, { backgroundColor: activeSubject.color + "22" }]}>
                  <Text style={[styles.weightageText, { color: activeSubject.color }]}>
                    {activeSubject.weightage}
                  </Text>
                </View>
              ) : null}
            </View>
            <Text style={[styles.chapterSub, { color: colors.mutedForeground }]}>
              {activeSubject.chapters.length} topics from your syllabus · tap to ask E-mate
            </Text>
            <View style={styles.chapterWrap}>
              {activeSubject.chapters.map((ch, i) => (
                <Pressable
                  key={ch + i}
                  onPress={() =>
                    router.push({
                      pathname: "/ask",
                      params: { topic: `${activeSubject.name} · ${ch}` },
                    })
                  }
                  style={[
                    styles.chapterChip,
                    {
                      backgroundColor: colors.card,
                      borderColor: activeSubject.color + "55",
                    },
                  ]}
                >
                  <View style={[styles.chapterDot, { backgroundColor: activeSubject.color }]} />
                  <Text style={[styles.chapterChipText, { color: colors.foreground }]} numberOfLines={1}>
                    {ch}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}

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
          const subject =
            visibleSubjects.find((s) => s.id === n.subjectId) ??
            visibleSubjects[0] ?? {
              id: n.subjectId,
              name: n.subjectId,
              short: n.subjectId,
              color: colors.lime,
              gradient: [colors.lime, colors.lime] as [string, string],
              chapters: [],
            };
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

        {isGuest && (
          <Pressable
            onPress={() => router.push("/login")}
            style={[styles.guestUpsell, { backgroundColor: colors.card, borderColor: colors.lime }]}
          >
            <View style={[styles.guestUpsellIcon, { backgroundColor: colors.lime }]}>
              <Feather name="lock" size={16} color="#0a0a0a" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.guestUpsellTitle, { color: colors.foreground }]}>
                {baseNotes.length - guestVisible.length}+ more notes locked
              </Text>
              <Text style={[styles.guestUpsellSub, { color: colors.mutedForeground }]}>
                Sign in for the full library, saves and AI summaries.
              </Text>
            </View>
            <Feather name="arrow-right" size={18} color={colors.foreground} />
          </Pressable>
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
  chapterHead: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  chapterTitle: {
    fontFamily: "Outfit_700Bold",
    fontSize: 18,
    letterSpacing: -0.4,
  },
  weightagePill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  weightageText: {
    fontFamily: "Inter_700Bold",
    fontSize: 10,
    letterSpacing: 0.4,
  },
  chapterSub: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    marginTop: 4,
    marginBottom: 12,
  },
  chapterWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chapterChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1,
    maxWidth: "100%",
  },
  chapterDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  chapterChipText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
    flexShrink: 1,
  },
  guestUpsell: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 20,
    borderWidth: 1,
    marginTop: 18,
  },
  guestUpsellIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  guestUpsellTitle: {
    fontFamily: "Outfit_700Bold",
    fontSize: 15,
    letterSpacing: -0.3,
  },
  guestUpsellSub: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    marginTop: 2,
  },
});
