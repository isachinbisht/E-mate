import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState, useRef } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  TextInput,
  Alert,
} from "react-native";
import Animated, { FadeIn, FadeInUp, Layout } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FirebaseRecaptchaVerifierModal } from "expo-firebase-recaptcha";
import { PhoneAuthProvider, signInWithCredential, RecaptchaVerifier } from "@firebase/auth";

import { Orb } from "@/components/Orb";
import { useUser } from "@/context/UserContext";
import { useColors } from "@/hooks/useColors";
import { useAuth } from "@/lib/auth";
import { auth, firebaseConfig } from "@/lib/firebaseConfig";

export default function LoginScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { continueAsGuest } = useUser();
  const { login, isLoading: authLoading } = useAuth();
  
  const [busy, setBusy] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [verificationId, setVerificationId] = useState<string | null>(null);
  const [verificationCode, setVerificationCode] = useState("");
  const [isOtpSent, setIsOtpSent] = useState(false);
  
  const recaptchaVerifier = useRef<FirebaseRecaptchaVerifierModal>(null);
  const webRecaptchaVerifier = useRef<any>(null);

  const topPad = Platform.OS === "web" ? Math.max(insets.top, 36) : insets.top + 12;

  const handleSendOtp = async () => {
    if (!phoneNumber || busy) return;
    setBusy(true);
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    
    try {
      let appVerifier: any;
      if (Platform.OS === "web") {
        if (!webRecaptchaVerifier.current) {
          webRecaptchaVerifier.current = new RecaptchaVerifier(auth, "recaptcha-container", {
            size: "invisible",
          });
        }
        appVerifier = webRecaptchaVerifier.current;
      } else {
        appVerifier = recaptchaVerifier.current!;
      }

      const phoneProvider = new PhoneAuthProvider(auth);
      const vid = await phoneProvider.verifyPhoneNumber(
        phoneNumber,
        appVerifier
      );
      setVerificationId(vid);
      setIsOtpSent(true);
      Alert.alert("Success", "Verification code has been sent to your phone.");
    } catch (err: any) {
      console.error(err);
      Alert.alert("Error", err.message || "Failed to send verification code.");
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!verificationId || !verificationCode || busy) return;
    setBusy(true);
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    
    try {
      const credential = PhoneAuthProvider.credential(
        verificationId,
        verificationCode
      );
      await signInWithCredential(auth, credential);
      // Auth context will automatically pick up the user change
      router.replace("/onboarding");
    } catch (err: any) {
      console.error(err);
      Alert.alert("Error", "Invalid verification code. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const handleSignIn = async () => {
    if (busy || authLoading) return;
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
      {Platform.OS !== "web" ? (
        <FirebaseRecaptchaVerifierModal
          ref={recaptchaVerifier}
          firebaseConfig={firebaseConfig}
          attemptInvisibleRetries={5}
        />
      ) : (
        <View nativeID="recaptcha-container" />
      )}
      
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
            {isOtpSent 
              ? "We've sent a 6-digit code to your phone. Enter it below to verify."
              : "sign in to save your progress, drop your class details, and unlock the full vibe."
            }
          </Text>
        </Animated.View>

        <Animated.View entering={FadeInUp.duration(500).delay(250)} style={{ marginTop: 38 }} layout={Layout.springify()}>
          {!isOtpSent ? (
            <View style={styles.formGroup}>
              <View style={[styles.inputContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Feather name="phone" size={18} color={colors.mutedForeground} style={styles.inputIcon} />
                <TextInput
                  placeholder="+1 123 456 7890"
                  placeholderTextColor={colors.mutedForeground}
                  value={phoneNumber}
                  onChangeText={setPhoneNumber}
                  keyboardType="phone-pad"
                  style={[styles.input, { color: colors.foreground }]}
                />
              </View>
              
              <Pressable
                onPress={handleSendOtp}
                disabled={busy || !phoneNumber}
                style={({ pressed }) => [
                  styles.cta,
                  {
                    backgroundColor: colors.lime,
                    opacity: (pressed || busy || !phoneNumber) ? 0.85 : 1,
                  },
                ]}
              >
                <Text style={styles.ctaText}>
                  {busy ? "Sending code..." : "Send Verification Code"}
                </Text>
                {!busy && <Feather name="arrow-right" size={18} color="#0a0a0a" />}
              </Pressable>
            </View>
          ) : (
            <View style={styles.formGroup}>
              <View style={[styles.inputContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Feather name="lock" size={18} color={colors.mutedForeground} style={styles.inputIcon} />
                <TextInput
                  placeholder="Enter 6-digit code"
                  placeholderTextColor={colors.mutedForeground}
                  value={verificationCode}
                  onChangeText={setVerificationCode}
                  keyboardType="number-pad"
                  maxLength={6}
                  style={[styles.input, { color: colors.foreground }]}
                />
              </View>
              
              <Pressable
                onPress={handleVerifyOtp}
                disabled={busy || verificationCode.length < 6}
                style={({ pressed }) => [
                  styles.cta,
                  {
                    backgroundColor: colors.lime,
                    opacity: (pressed || busy || verificationCode.length < 6) ? 0.85 : 1,
                  },
                ]}
              >
                <Text style={styles.ctaText}>
                  {busy ? "Verifying..." : "Verify & Continue"}
                </Text>
                {!busy && <Feather name="check-circle" size={18} color="#0a0a0a" />}
              </Pressable>
              
              <Pressable 
                onPress={() => setIsOtpSent(false)} 
                style={{ marginTop: 16, alignSelf: "center" }}
              >
                <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_500Medium", fontSize: 13 }}>
                  Entered wrong number? <Text style={{ color: colors.lime }}>Change</Text>
                </Text>
              </Pressable>
            </View>
          )}

          <View style={styles.divider}>
            <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
            <Text style={[styles.dividerText, { color: colors.mutedForeground }]}>or</Text>
            <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
          </View>

          <Pressable
            onPress={handleSignIn}
            disabled={busy || authLoading}
            style={({ pressed }) => [
              styles.secondaryCta,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                opacity: pressed || busy || authLoading ? 0.8 : 1,
              },
            ]}
          >
            <Feather name="mail" size={18} color={colors.foreground} />
            <Text style={[styles.secondaryCtaText, { color: colors.foreground }]}>
              {authLoading ? "Opening sign-in..." : "Sign in with Email/OIDC"}
            </Text>
          </Pressable>

          <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Feather name="shield" size={14} color={colors.lime} />
            <Text style={[styles.infoText, { color: colors.mutedForeground }]}>
              Secure sign-in protected by Firebase Recaptcha.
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
  formGroup: {
    gap: 16,
  },
  inputContainer: {
    height: 60,
    borderRadius: 20,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontFamily: "Inter_500Medium",
    fontSize: 16,
  },
  cta: {
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 10,
    shadowColor: "#c5f44a",
    shadowOpacity: 0.4,
    shadowRadius: 15,
    shadowOffset: { width: 0, height: 4 },
  },
  ctaText: {
    fontFamily: "Outfit_700Bold",
    fontSize: 17,
    color: "#0a0a0a",
    letterSpacing: -0.3,
  },
  secondaryCta: {
    height: 56,
    borderRadius: 28,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 10,
  },
  secondaryCtaText: {
    fontFamily: "Outfit_700Bold",
    fontSize: 15,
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
