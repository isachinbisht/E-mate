import { Feather } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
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
import { router } from "expo-router";

import { useColors } from "@/hooks/useColors";

type Props = {
  onAsk?: () => void;
};

const BARS = [0.4, 0.7, 1.0, 0.6, 0.3];

export function MicBar({ onAsk }: Props) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const bottomInset = Platform.OS === "web" ? 24 : insets.bottom + 8;

  return (
    <View style={[styles.wrap, { bottom: bottomInset }]} pointerEvents="box-none">
      <BlurView intensity={Platform.OS === "ios" ? 60 : 0} tint="dark" style={[styles.bar, { borderColor: colors.border }]}>
        <View
          style={[
            StyleSheet.absoluteFill,
            {
              backgroundColor: Platform.OS === "ios" ? "rgba(16, 10, 28, 0.6)" : colors.card,
              borderRadius: 28,
            },
          ]}
        />
        <Pressable
          onPress={() => (onAsk ? onAsk() : router.push("/ask"))}
          style={styles.hint}
        >
          <Feather name="message-circle" size={18} color={colors.mutedForeground} />
          <Text style={[styles.hintText, { color: colors.mutedForeground }]}>ask e-mate anything…</Text>
        </Pressable>
        <Waveform />
        <Pressable onPress={() => (onAsk ? onAsk() : router.push("/ask"))}>
          <LinearGradient
            colors={[colors.iris3, colors.iris1, colors.iris2]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.mic}
          >
            <Feather name="mic" size={20} color="#fff" />
          </LinearGradient>
        </Pressable>
      </BlurView>
    </View>
  );
}

function Waveform() {
  return (
    <View style={styles.waveWrap}>
      {BARS.map((h, i) => (
        <WaveBar key={i} h={h} delay={i * 120} />
      ))}
    </View>
  );
}

function WaveBar({ h, delay }: { h: number; delay: number }) {
  const colors = useColors();
  const v = useSharedValue(h);
  useEffect(() => {
    v.value = withRepeat(
      withSequence(
        withTiming(h * 0.4, { duration: delay }),
        withTiming(1, { duration: 600, easing: Easing.inOut(Easing.ease) }),
        withTiming(h * 0.4, { duration: 600, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      false,
    );
    return () => cancelAnimation(v);
  }, [v, h, delay]);
  const style = useAnimatedStyle(() => ({
    height: 4 + v.value * 18,
  }));
  return <Animated.View style={[styles.waveBar, { backgroundColor: colors.iris1 }, style]} />;
}

const styles = StyleSheet.create({
  wrap: {
    position: "absolute",
    left: 16,
    right: 16,
    alignItems: "stretch",
  },
  bar: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 14,
    gap: 10,
    borderRadius: 28,
    borderWidth: 1,
    overflow: "hidden",
  },
  hint: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  hintText: {
    fontFamily: "Inter_500Medium",
    fontSize: 14,
  },
  waveWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    marginRight: 4,
  },
  waveBar: {
    width: 3,
    borderRadius: 2,
  },
  mic: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#a855f7",
    shadowOpacity: 0.6,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 0 },
  },
});
