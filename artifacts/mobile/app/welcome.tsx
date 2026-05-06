import React, { useEffect } from "react";
import { View, Text, StyleSheet, Pressable, Platform } from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { FadeIn, FadeInDown, FadeInUp } from "react-native-reanimated";
import * as Haptics from "expo-haptics";

import { Orb } from "@/components/Orb";
import { NoiseOverlay } from "@/components/NoiseOverlay";
import { useColors } from "@/hooks/useColors";

export default function WelcomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();

  const handleGetStarted = () => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push("/login");
  };

  const topPad = Math.max(insets.top, 24);
  const bottomPad = Math.max(insets.bottom, 24);

  return (
    <View style={styles.container}>
      <NoiseOverlay density={100} opacity={0.03} />

      {/* Topographic Background */}
      <View pointerEvents="none" style={styles.contoursWrap}>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <View
            key={i}
            style={[
              styles.contour,
              {
                width: 300 + i * 80,
                height: 250 + i * 70,
                borderRadius: 200 + i * 50,
                opacity: 0.05 + i * 0.01,
                borderColor: "#fff",
                transform: [{ rotate: "-15deg" }]
              },
            ]}
          />
        ))}
      </View>

      <View style={[styles.content, { paddingTop: topPad, paddingBottom: bottomPad }]}>
        
        {/* Top Pill */}
        <Animated.View entering={FadeInDown.duration(600).delay(100)} style={styles.topArea}>
          <View style={[styles.badge, { backgroundColor: colors.lime }]}>
            <Text style={styles.badgeText}>Personal AI Buddy</Text>
          </View>
        </Animated.View>

        {/* Center Orb */}
        <Animated.View entering={FadeIn.duration(800).delay(300)} style={styles.orbContainer}>
          <Orb size={320} glowColor={colors.lime} />
        </Animated.View>

        {/* Bottom Content */}
        <View style={styles.bottomArea}>
          <Animated.View entering={FadeInUp.duration(600).delay(500)}>
            <Text style={styles.title}>
              How may I help{"\n"}you today!
            </Text>
          </Animated.View>

          <Animated.View entering={FadeInUp.duration(600).delay(700)}>
            <Pressable
              onPress={handleGetStarted}
              style={({ pressed }) => [
                styles.button,
                { opacity: pressed ? 0.8 : 1 }
              ]}
            >
              <Text style={styles.buttonText}>Get Started</Text>
            </Pressable>
          </Animated.View>
        </View>

      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000000",
  },
  contoursWrap: {
    position: "absolute",
    top: "-5%",
    right: "-30%",
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    height: "100%",
  },
  contour: {
    position: "absolute",
    borderWidth: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: "space-between",
  },
  topArea: {
    alignItems: "center",
    marginTop: 20,
  },
  badge: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 24,
  },
  badgeText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    color: "#0a0a0a",
  },
  orbContainer: {
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
  },
  bottomArea: {
    gap: 32,
    marginBottom: 20,
  },
  title: {
    fontFamily: "Outfit_500Medium",
    fontSize: 38,
    color: "#ffffff",
    textAlign: "center",
    lineHeight: 46,
    letterSpacing: -1,
  },
  button: {
    backgroundColor: "#ffffff",
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
  },
  buttonText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 18,
    color: "#000000",
  },
});
