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

type Props = {
  size?: number;
  onPress?: () => void;
  glowColor?: string;
};

export function Orb({ size = 240, onPress, glowColor = "#c5f44a" }: Props) {
  const float = useSharedValue(0);
  const rotate = useSharedValue(0);
  const press = useSharedValue(1);
  const ring1 = useSharedValue(0);
  const ring2 = useSharedValue(0);

  useEffect(() => {
    float.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 2800, easing: Easing.inOut(Easing.ease) }),
        withTiming(0, { duration: 2800, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      false,
    );
    rotate.value = withRepeat(
      withTiming(1, { duration: 18000, easing: Easing.linear }),
      -1,
      false,
    );
    const startRing = (val: typeof ring1, delay: number) => {
      val.value = withRepeat(
        withSequence(
          withTiming(0, { duration: delay }),
          withTiming(1, { duration: 3200, easing: Easing.out(Easing.ease) }),
        ),
        -1,
        false,
      );
    };
    startRing(ring1, 0);
    startRing(ring2, 1400);
    return () => {
      cancelAnimation(float);
      cancelAnimation(rotate);
      cancelAnimation(ring1);
      cancelAnimation(ring2);
    };
  }, [float, rotate, ring1, ring2]);

  const orbStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: -10 + float.value * -16 },
      { scale: press.value },
    ],
  }));

  const innerSwirl = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotate.value * 360}deg` }],
  }));

  const ring1Style = useAnimatedStyle(() => ({
    opacity: 0.45 * (1 - ring1.value),
    transform: [{ scale: 0.85 + ring1.value * 0.7 }],
  }));
  const ring2Style = useAnimatedStyle(() => ({
    opacity: 0.45 * (1 - ring2.value),
    transform: [{ scale: 0.85 + ring2.value * 0.7 }],
  }));

  const handlePressIn = () => {
    press.value = withSpring(0.96, { damping: 12 });
  };
  const handlePressOut = () => {
    press.value = withSpring(1, { damping: 8, stiffness: 120 });
  };

  return (
    <Pressable
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={onPress}
      style={[styles.wrap, { width: size * 1.5, height: size * 1.5 }]}
    >
      {/* glow */}
      <View
        style={[
          styles.glow,
          {
            width: size * 1.4,
            height: size * 1.4,
            borderRadius: size,
            backgroundColor: glowColor,
            opacity: 0.12,
          },
        ]}
      />
      <Animated.View
        style={[
          styles.ring,
          {
            width: size * 1.3,
            height: size * 1.3,
            borderColor: glowColor,
            borderRadius: size,
          },
          ring1Style,
        ]}
      />
      <Animated.View
        style={[
          styles.ring,
          {
            width: size * 1.15,
            height: size * 1.15,
            borderColor: glowColor,
            borderRadius: size,
          },
          ring2Style,
        ]}
      />

      <Animated.View style={[styles.orbWrap, { width: size, height: size, borderRadius: size / 2 }, orbStyle]}>
        {/* base dark sphere */}
        <View
          style={[
            StyleSheet.absoluteFill,
            { borderRadius: size / 2, backgroundColor: "#0a0a14" },
          ]}
        />

        {/* iridescent inner swirl */}
        <Animated.View style={[StyleSheet.absoluteFill, innerSwirl]}>
          <LinearGradient
            colors={["#1e1330", "#3b2566", "#7c3aed", "#1e3a8a", "#0a0a14"]}
            start={{ x: 0.1, y: 0.1 }}
            end={{ x: 0.9, y: 0.95 }}
            style={[StyleSheet.absoluteFill, { borderRadius: size / 2 }]}
          />
          <LinearGradient
            colors={["transparent", "#06b6d480", "#ec489960", "transparent"]}
            start={{ x: 0, y: 0.3 }}
            end={{ x: 1, y: 0.7 }}
            style={[StyleSheet.absoluteFill, { borderRadius: size / 2 }]}
          />
          <View
            style={{
              position: "absolute",
              top: size * 0.18,
              left: size * 0.22,
              width: size * 0.45,
              height: size * 0.35,
              borderRadius: size * 0.25,
              backgroundColor: "#3b82f6",
              opacity: 0.55,
            }}
          />
          <View
            style={{
              position: "absolute",
              bottom: size * 0.15,
              right: size * 0.18,
              width: size * 0.32,
              height: size * 0.28,
              borderRadius: size * 0.2,
              backgroundColor: "#ec4899",
              opacity: 0.5,
            }}
          />
        </Animated.View>

        {/* edge dark vignette via radial-ish gradient overlay */}
        <LinearGradient
          colors={["transparent", "transparent", "rgba(0,0,0,0.55)"]}
          start={{ x: 0.5, y: 0.5 }}
          end={{ x: 1, y: 1 }}
          style={[StyleSheet.absoluteFill, { borderRadius: size / 2 }]}
        />
        <LinearGradient
          colors={["transparent", "transparent", "rgba(0,0,0,0.55)"]}
          start={{ x: 0.5, y: 0.5 }}
          end={{ x: 0, y: 1 }}
          style={[StyleSheet.absoluteFill, { borderRadius: size / 2 }]}
        />

        {/* glossy top highlight */}
        <View
          style={{
            position: "absolute",
            top: size * 0.08,
            left: size * 0.18,
            width: size * 0.55,
            height: size * 0.22,
            borderRadius: size * 0.22,
            backgroundColor: "rgba(255,255,255,0.85)",
            opacity: 0.85,
            transform: [{ rotate: "-22deg" }],
          }}
        />
        <View
          style={{
            position: "absolute",
            top: size * 0.06,
            left: size * 0.24,
            width: size * 0.35,
            height: size * 0.1,
            borderRadius: size * 0.1,
            backgroundColor: "#ffffff",
            opacity: 0.95,
            transform: [{ rotate: "-22deg" }],
          }}
        />

        {/* small bottom-right reflection */}
        <View
          style={{
            position: "absolute",
            bottom: size * 0.18,
            right: size * 0.24,
            width: size * 0.18,
            height: size * 0.08,
            borderRadius: size * 0.08,
            backgroundColor: "rgba(255,255,255,0.55)",
            transform: [{ rotate: "20deg" }],
          }}
        />

        {/* outer rim highlight */}
        <View
          style={{
            position: "absolute",
            inset: 0 as any,
            borderRadius: size / 2,
            borderWidth: 1.5,
            borderColor: "rgba(255,255,255,0.18)",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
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
    borderWidth: 1,
  },
  glow: {
    position: "absolute",
  },
  orbWrap: {
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    shadowColor: "#7c3aed",
    shadowOpacity: 0.7,
    shadowRadius: 40,
    shadowOffset: { width: 0, height: 0 },
  },
});
