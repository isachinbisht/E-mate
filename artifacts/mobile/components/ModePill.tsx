import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

import type { ModeMeta } from "@/constants/data";
import { useColors } from "@/hooks/useColors";

type Props = {
  mode: ModeMeta;
  active: boolean;
  onPress: () => void;
  compact?: boolean;
};

export function ModePill({ mode, active, onPress, compact }: Props) {
  const colors = useColors();
  const handlePress = () => {
    if (Platform.OS !== "web") {
      Haptics.selectionAsync();
    }
    onPress();
  };
  return (
    <Pressable onPress={handlePress} style={({ pressed }) => [{ opacity: pressed ? 0.85 : 1, flex: compact ? 0 : 1 }]}>
      {active ? (
        <LinearGradient
          colors={mode.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.pill, compact && styles.compact, styles.activeShadow, { shadowColor: mode.glow }]}
        >
          <Text style={styles.emoji}>{mode.emoji}</Text>
          <Text style={[styles.label, { color: "#fff" }]}>{mode.label}</Text>
        </LinearGradient>
      ) : (
        <View
          style={[
            styles.pill,
            compact && styles.compact,
            { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 },
          ]}
        >
          <Text style={styles.emoji}>{mode.emoji}</Text>
          <Text style={[styles.label, { color: colors.foreground }]}>{mode.label}</Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  compact: {
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  emoji: {
    fontSize: 18,
  },
  label: {
    fontFamily: "Inter_700Bold",
    fontSize: 15,
    letterSpacing: 0.2,
  },
  activeShadow: {
    shadowOpacity: 0.6,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 0 },
    elevation: 8,
  },
});
