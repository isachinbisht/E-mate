import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, { FadeIn, FadeInUp } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Orb } from "@/components/Orb";
import { useUser } from "@/context/UserContext";
import { useColors } from "@/hooks/useColors";
import { useAuth } from "@/lib/auth";

export default function LoginScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { continueAsGuest } = useUser();
  const { login, isLoading } = useAuth();
  const [busy, setBusy] = useState(false);

  const topPad = Platform.OS === "web" ? Math.max(insets.top, 36) : insets.top + 12;

  const handleSignIn = async () => {
    if (busy || isLoading) return;
    setBusy(true);
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      await login();
    } finally {
      setBusy(false);
    }
  };

  const handleGuest = async () => {
    if (busy) return;
    setBusy(true);
    if (Platform.OS !== "web") Haptics.selectionAsync();
    await continueAsGuest();
    router.replace("/onboarding");
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: topPad,
          paddingHorizontal: 24,
          paddingBottom: 36,
          flexGrow: 1,
        }}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeIn.duration(500)} style={styles.heroOrb}>
          <Orb size={140} glowColor={colors.lime} />
        </Animated.View>

        <Animated.View entering={FadeInUp.duration(500).delay(100)}>
          <View style={[styles.pill, { backgroundColor: colors.lime, alignSelf: "center" }]}>
            <Text style={styles.pillText}>E-mate</Text>
          </View>
          <Text style={[styles.title, { color: colors.foreground }]}>
            welcome to{"\n"}your study buddy
          </Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            sign in to save your progress, drop your class details, and unlock the full vibe.
          </Text>
        </Animated.View>

        <Animated.View entering={FadeInUp.duration(500).delay(250)} style={{ marginTop: 38 }}>
          <Pressable
            onPress={handleSignIn}
            disabled={busy || isLoading}
            style={({ pressed }) => [
              styles.cta,
              {
                backgroundColor: colors.lime,
                opacity: pressed || busy || isLoading ? 0.85 : 1,
              },
            ]}
          >
            <Feather name="log-in" size={18} color="#0a0a0a" />
            <Text style={styles.ctaText}>
              {busy || isLoading ? "Opening secure sign-in…" : "Sign in to continue"}
            </Text>
          </Pressable>

          <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Feather name="shield" size={14} color={colors.lime} />
            <Text style={[styles.infoText, { color: colors.mutedForeground }]}>
              Secure sign-in opens in a private tab. Works on web, iOS and Android.
            </Text>
          </View>

          <View style={styles.divider}>
            <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
            <Text style={[styles.dividerText, { color: colors.mutedForeground }]}>or</Text>
            <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
          </View>

          <Pressable
            onPress={handleGuest}
            disabled={busy}
            style={({ pressed }) => [
              styles.guestCta,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <Feather name="user-x" size={16} color={colors.foreground} />
            <Text style={[styles.guestCtaText, { color: colors.foreground }]}>
              Continue as guest
            </Text>
            <Text style={[styles.guestHint, { color: colors.mutedForeground }]}>
              (some features locked 🔒)
            </Text>
          </Pressable>
        </Animated.View>

        <Animated.View entering={FadeInUp.duration(500).delay(400)} style={{ marginTop: 28 }}>
          <Text style={[styles.tos, { color: colors.mutedForeground }]}>
            By continuing, you agree to our friendly{" "}
            <Text style={{ textDecorationLine: "underline" }}>Terms</Text> and{" "}
            <Text style={{ textDecorationLine: "underline" }}>Privacy</Text>.
          </Text>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  heroOrb: { alignItems: "center", marginBottom: 16 },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 14,
    marginBottom: 18,
  },
  pillText: {
    fontFamily: "Inter_700Bold",
    fontSize: 12,
    color: "#0a0a0a",
    letterSpacing: 0.4,
  },
  title: {
    fontFamily: "Outfit_700Bold",
    fontSize: 32,
    letterSpacing: -1.2,
    lineHeight: 38,
    textAlign: "center",
  },
  subtitle: {
    fontFamily: "Inter_500Medium",
    fontSize: 14,
    lineHeight: 20,
    textAlign: "center",
    marginTop: 12,
    paddingHorizontal: 8,
  },
  cta: {
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 10,
    shadowColor: "#c5f44a",
    shadowOpacity: 0.6,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 0 },
  },
  ctaText: {
    fontFamily: "Outfit_700Bold",
    fontSize: 17,
    color: "#0a0a0a",
    letterSpacing: -0.3,
  },
  infoCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1,
  },
  infoText: {
    flex: 1,
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    lineHeight: 16,
  },
  divider: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginVertical: 22,
  },
  dividerLine: { flex: 1, height: 1 },
  dividerText: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    letterSpacing: 0.4,
  },
  guestCta: {
    height: 56,
    borderRadius: 28,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
  },
  guestCtaText: {
    fontFamily: "Outfit_700Bold",
    fontSize: 15,
  },
  guestHint: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
  },
  tos: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
    lineHeight: 16,
    textAlign: "center",
    paddingHorizontal: 20,
  },
});
