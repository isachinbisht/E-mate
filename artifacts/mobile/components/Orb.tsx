import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import { useColors } from "@/hooks/useColors";

type Props = {
  size?: number;
  onPress?: () => void;
  glowColor?: string;
};

export function Orb({ size = 220, onPress, glowColor }: Props) {
  const colors = useColors();
  const float = useSharedValue(0);
  const rotate = useSharedValue(0);
  const press = useSharedValue(1);
  const ring1 = useSharedValue(0);
  const ring2 = useSharedValue(0);
  const ring3 = useSharedValue(0);

  useEffect(() => {
    float.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 2400, easing: Easing.inOut(Easing.ease) }),
        withTiming(0, { duration: 2400, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      false,
    );
    rotate.value = withRepeat(
      withTiming(1, { duration: 16000, easing: Easing.linear }),
      -1,
      false,
    );
    const startRing = (val: typeof ring1, delay: number) => {
      val.value = withRepeat(
        withSequence(
          withTiming(0, { duration: delay }),
          withTiming(1, { duration: 2800, easing: Easing.out(Easing.ease) }),
        ),
        -1,
        false,
      );
    };
    startRing(ring1, 0);
    startRing(ring2, 900);
    startRing(ring3, 1800);
    return () => {
      cancelAnimation(float);
      cancelAnimation(rotate);
      cancelAnimation(ring1);
      cancelAnimation(ring2);
      cancelAnimation(ring3);
    };
  }, [float, rotate, ring1, ring2, ring3]);

  const orbStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: -8 + float.value * -16 },
      { scale: press.value },
      { rotate: `${rotate.value * 360}deg` },
    ],
  }));

  const ring1Style = useAnimatedStyle(() => ({
    opacity: 0.55 * (1 - ring1.value),
    transform: [{ scale: 0.85 + ring1.value * 0.9 }],
  }));
  const ring2Style = useAnimatedStyle(() => ({
    opacity: 0.55 * (1 - ring2.value),
    transform: [{ scale: 0.85 + ring2.value * 0.9 }],
  }));
  const ring3Style = useAnimatedStyle(() => ({
    opacity: 0.55 * (1 - ring3.value),
    transform: [{ scale: 0.85 + ring3.value * 0.9 }],
  }));

  const handlePressIn = () => {
    press.value = withSpring(0.95, { damping: 12 });
  };
  const handlePressOut = () => {
    press.value = withSpring(1, { damping: 8, stiffness: 120 });
  };

  const ringColor = glowColor ?? colors.primary;

  return (
    <Pressable
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={onPress}
      style={[styles.wrap, { width: size * 1.8, height: size * 1.8 }]}
    >
      <Animated.View
        style={[
          styles.ring,
          { width: size * 1.6, height: size * 1.6, borderColor: ringColor, borderRadius: size },
          ring1Style,
        ]}
      />
      <Animated.View
        style={[
          styles.ring,
          { width: size * 1.4, height: size * 1.4, borderColor: ringColor, borderRadius: size },
          ring2Style,
        ]}
      />
      <Animated.View
        style={[
          styles.ring,
          { width: size * 1.15, height: size * 1.15, borderColor: ringColor, borderRadius: size },
          ring3Style,
        ]}
      />

      <View
        style={[
          styles.glow,
          {
            width: size * 1.3,
            height: size * 1.3,
            borderRadius: size,
            backgroundColor: ringColor,
            opacity: 0.18,
          },
        ]}
      />

      <Animated.View style={[styles.orbWrap, { width: size, height: size }, orbStyle]}>
        <LinearGradient
          colors={[colors.iris3, colors.iris1, colors.iris2, colors.iris4]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[StyleSheet.absoluteFill, { borderRadius: size / 2 }]}
        />
        <LinearGradient
          colors={["rgba(255,255,255,0.55)", "rgba(255,255,255,0)"]}
          start={{ x: 0.2, y: 0.1 }}
          end={{ x: 0.6, y: 0.6 }}
          style={[StyleSheet.absoluteFill, { borderRadius: size / 2 }]}
        />
        <View
          style={{
            position: "absolute",
            top: size * 0.12,
            left: size * 0.18,
            width: size * 0.28,
            height: size * 0.18,
            borderRadius: size * 0.18,
            backgroundColor: "rgba(255,255,255,0.65)",
            opacity: 0.85,
            transform: [{ rotate: "-25deg" }],
          }}
        />
        <View
          style={{
            position: "absolute",
            bottom: size * 0.18,
            right: size * 0.22,
            width: size * 0.12,
            height: size * 0.08,
            borderRadius: size * 0.08,
            backgroundColor: "rgba(255,255,255,0.4)",
            transform: [{ rotate: "20deg" }],
          }}
        />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: "center",
    justifyContent: "center",
  },
  ring: {
    position: "absolute",
    borderWidth: 1.5,
  },
  glow: {
    position: "absolute",
  },
  orbWrap: {
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    shadowColor: "#a855f7",
    shadowOpacity: 0.8,
    shadowRadius: 30,
    shadowOffset: { width: 0, height: 0 },
  },
});
