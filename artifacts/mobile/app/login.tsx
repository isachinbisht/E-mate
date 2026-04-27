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
  TextInput,
  View,
} from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import Animated, { FadeIn, FadeInUp } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Orb } from "@/components/Orb";
import { useUser } from "@/context/UserContext";
import { useColors } from "@/hooks/useColors";

export default function LoginScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { signIn, continueAsGuest } = useUser();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);

  const topPad = Platform.OS === "web" ? Math.max(insets.top, 36) : insets.top + 12;

  const handleSignIn = async () => {
    const finalName = name.trim() || (email.trim().split("@")[0] ?? "Friend");
    if (!finalName) return;
    setBusy(true);
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await signIn({ name: finalName, email: email.trim() || undefined });
    router.replace("/onboarding");
  };

  const handleGuest = async () => {
    setBusy(true);
    if (Platform.OS !== "web") Haptics.selectionAsync();
    await continueAsGuest();
    router.replace("/onboarding");
  };

  const handleSocial = async (provider: string) => {
    setBusy(true);
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await signIn({ name: provider === "google" ? "Maya" : provider === "apple" ? "Maya" : "Maya" });
    router.replace("/onboarding");
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={{
            paddingTop: topPad,
            paddingHorizontal: 24,
            paddingBottom: 36,
            flexGrow: 1,
          }}
          keyboardShouldPersistTaps="handled"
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
              log in to save your progress, drop your class details, and unlock the full vibe.
            </Text>
          </Animated.View>

          <Animated.View entering={FadeInUp.duration(500).delay(200)} style={{ marginTop: 28 }}>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>Your name</Text>
            <View style={[styles.inputWrap, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Feather name="user" size={16} color={colors.mutedForeground} />
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="like Maya, Aarav, Riya…"
                placeholderTextColor={colors.mutedForeground}
                style={[styles.input, { color: colors.foreground }]}
                autoCapitalize="words"
                returnKeyType="next"
              />
            </View>

            <Text style={[styles.label, { color: colors.mutedForeground, marginTop: 14 }]}>
              Email <Text style={{ opacity: 0.5 }}>(optional)</Text>
            </Text>
            <View style={[styles.inputWrap, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Feather name="mail" size={16} color={colors.mutedForeground} />
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="you@school.com"
                placeholderTextColor={colors.mutedForeground}
                style={[styles.input, { color: colors.foreground }]}
                autoCapitalize="none"
                keyboardType="email-address"
                returnKeyType="done"
                onSubmitEditing={handleSignIn}
              />
            </View>
          </Animated.View>

          <Animated.View entering={FadeInUp.duration(500).delay(300)} style={{ marginTop: 22 }}>
            <Pressable
              onPress={handleSignIn}
              disabled={busy}
              style={({ pressed }) => [
                styles.cta,
                { backgroundColor: colors.lime, opacity: pressed ? 0.9 : 1 },
              ]}
            >
              <Text style={styles.ctaText}>Let's go</Text>
              <Feather name="arrow-right" size={18} color="#0a0a0a" />
            </Pressable>

            <View style={styles.divider}>
              <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
              <Text style={[styles.dividerText, { color: colors.mutedForeground }]}>or</Text>
              <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
            </View>

            <View style={styles.socialRow}>
              <Pressable
                onPress={() => handleSocial("google")}
                style={[styles.socialBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
              >
                <Text style={styles.socialEmoji}>G</Text>
              </Pressable>
              <Pressable
                onPress={() => handleSocial("apple")}
                style={[styles.socialBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
              >
                <Feather name="smartphone" size={18} color={colors.foreground} />
              </Pressable>
              <Pressable
                onPress={() => handleSocial("facebook")}
                style={[styles.socialBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
              >
                <Text style={[styles.socialEmoji, { color: "#3b82f6" }]}>f</Text>
              </Pressable>
            </View>

            <Pressable
              onPress={handleGuest}
              disabled={busy}
              style={({ pressed }) => [styles.guestBtn, { opacity: pressed ? 0.7 : 1 }]}
            >
              <Feather name="user-x" size={14} color={colors.mutedForeground} />
              <Text style={[styles.guestText, { color: colors.mutedForeground }]}>
                Continue as guest
              </Text>
              <Text style={[styles.guestHint, { color: colors.mutedForeground }]}>
                (some features locked 🔒)
              </Text>
            </Pressable>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  heroOrb: {
    alignItems: "center",
    marginBottom: 16,
  },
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
  label: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
    letterSpacing: 0.3,
    marginBottom: 6,
    textTransform: "uppercase",
  },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    height: 52,
    borderRadius: 16,
    borderWidth: 1,
  },
  input: {
    flex: 1,
    fontFamily: "Inter_500Medium",
    fontSize: 15,
  },
  cta: {
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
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
  divider: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginVertical: 22,
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    letterSpacing: 0.4,
  },
  socialRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 14,
  },
  socialBtn: {
    width: 60,
    height: 52,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  socialEmoji: {
    fontFamily: "Outfit_700Bold",
    fontSize: 22,
    color: "#fff",
  },
  guestBtn: {
    marginTop: 26,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    flexWrap: "wrap",
  },
  guestText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
    textDecorationLine: "underline",
  },
  guestHint: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    opacity: 0.7,
  },
});
