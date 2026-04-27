import { Feather } from "@expo/vector-icons";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { useColors } from "@/hooks/useColors";

type Props = {
  title: string;
  subtitle?: string;
  icon: keyof typeof Feather.glyphMap;
  bg: string;
  fg?: string;
  size?: "tall" | "short";
  onPress: () => void;
};

export function ActionCard({
  title,
  subtitle,
  icon,
  bg,
  fg = "#0a0a0a",
  size = "tall",
  onPress,
}: Props) {
  const colors = useColors();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [{ opacity: pressed ? 0.92 : 1, flex: 1 }]}
    >
      <View
        style={[
          styles.card,
          { backgroundColor: bg, minHeight: size === "tall" ? 170 : 110 },
        ]}
      >
        <View style={styles.topRow}>
          <View style={[styles.iconWrap, { backgroundColor: "rgba(0,0,0,0.12)" }]}>
            <Feather name={icon} size={18} color={fg} />
          </View>
          <View style={[styles.arrowBadge, { backgroundColor: colors.background }]}>
            <Feather name="arrow-up-right" size={14} color={colors.foreground} />
          </View>
        </View>

        <View>
          <Text style={[styles.title, { color: fg }]}>{title}</Text>
          {subtitle ? (
            <Text style={[styles.subtitle, { color: fg, opacity: 0.65 }]}>
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 28,
    padding: 18,
    justifyContent: "space-between",
    overflow: "hidden",
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  arrowBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontFamily: "Outfit_700Bold",
    fontSize: 22,
    letterSpacing: -0.6,
    lineHeight: 26,
  },
  subtitle: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    marginTop: 4,
    lineHeight: 16,
  },
});
