import { Feather, FontAwesome5 } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState, useRef, useEffect } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  TextInput,
  Alert,
  KeyboardAvoidingView,
} from "react-native";
import Animated, { FadeInUp, Layout } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FirebaseRecaptchaVerifierModal } from "expo-firebase-recaptcha";
import { 
  PhoneAuthProvider, 
  signInWithCredential, 
  RecaptchaVerifier, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  OAuthProvider
} from "firebase/auth";
import * as AppleAuthentication from "expo-apple-authentication";
// Removed static import of GoogleSignin to prevent Expo Go crashes
// import { GoogleSignin } from "@react-native-google-signin/google-signin";

import { useUser } from "@/context/UserContext";
import { useColors } from "@/hooks/useColors";
import { auth, firebaseConfig } from "@/lib/firebaseConfig";

// Google Sign-In configuration is now handled inside the component to prevent early native module access crashes.

export default function LoginScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { continueAsGuest, signIn } = useUser();

  useEffect(() => {
    // Configure Google Sign-In only on native platforms and if the module exists
    if (Platform.OS !== 'web') {
      try {
        const { GoogleSignin } = require("@react-native-google-signin/google-signin");
        GoogleSignin.configure({
          webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || "YOUR_WEB_CLIENT_ID.apps.googleusercontent.com",
        });
      } catch (e) {
        console.log("Google Sign-In module not found (Expo Go). Sign-in via Google will be disabled.");
      }
    }
  }, []);
  
  const [isLogin, setIsLogin] = useState(false);
  const [authMethod, setAuthMethod] = useState<"email" | "phone">("email");
  const [busy, setBusy] = useState(false);
  
  // Email state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);

  // Phone state
  const [phoneNumber, setPhoneNumber] = useState("");
  const [verificationId, setVerificationId] = useState<string | null>(null);
  const [verificationCode, setVerificationCode] = useState("");
  const [isOtpSent, setIsOtpSent] = useState(false);
  
  const recaptchaVerifier = useRef<FirebaseRecaptchaVerifierModal>(null);
  const webRecaptchaVerifier = useRef<any>(null);

  const topPad = Platform.OS === "web" ? Math.max(insets.top, 36) : insets.top + 12;

  const handleEmailAuth = async () => {
    if (!email || !password || busy) return;
    if (!isLogin && !acceptTerms) {
      Alert.alert("Terms Required", "Please accept the terms and privacy policy.");
      return;
    }
    setBusy(true);
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
      }
      
      const defaultName = email.split("@")[0] || "Friend";
      await signIn({ name: defaultName, email });
      
      router.replace("/onboarding");
    } catch (err: any) {
      Alert.alert("Error", err.message || "Authentication failed.");
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleAuth = async () => {
    if (busy) return;
    setBusy(true);
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      // Check if Google Sign-In is available (it's missing in Expo Go)
      let googleModule;
      try {
        googleModule = require("@react-native-google-signin/google-signin");
        await googleModule.GoogleSignin.hasPlayServices();
      } catch (e) {
        Alert.alert(
          "Google Sign-In Unavailable",
          "Google Sign-In is not supported in Expo Go. Please use a Development Build or sign in with Email/Phone instead."
        );
        return;
      }

      const { GoogleSignin } = googleModule;
      const response = await GoogleSignin.signIn();
      
      if (response.type !== 'success') {
        throw new Error("Google sign-in was not successful");
      }
      
      const idToken = response.data.idToken;
      if (!idToken) throw new Error("No ID token returned from Google");
      
      const credential = GoogleAuthProvider.credential(idToken);
      await signInWithCredential(auth, credential);
      
      const userObj = response.data.user;
      const defaultName = userObj?.name || userObj?.email?.split("@")[0] || "Friend";
      await signIn({ name: defaultName, email: userObj?.email || undefined });
      
      router.replace("/onboarding");
    } catch (err: any) {
      console.error("Google Auth Error:", err);
      Alert.alert("Google Sign-In Error", err.message || "Ensure you have added your Google Web Client ID to .env and rebuilt the app.");
    } finally {
      setBusy(false);
    }
  };

  const handleAppleAuth = async () => {
    if (Platform.OS !== "ios") {
      Alert.alert("Unsupported", "Apple Sign-In is only available on iOS devices.");
      return;
    }
    if (busy) return;
    setBusy(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
      });
      
      const provider = new OAuthProvider('apple.com');
      const authCredential = provider.credential({
        idToken: credential.identityToken!,
      });
      
      await signInWithCredential(auth, authCredential);
      
      const defaultName = credential.fullName?.givenName || "Friend";
      await signIn({ name: defaultName, email: credential.email || undefined });
      
      router.replace("/onboarding");
    } catch (err: any) {
      if (err.code !== 'ERR_REQUEST_CANCELED') {
        console.error("Apple Auth Error:", err);
        Alert.alert("Apple Sign-In Error", err.message || "Failed to sign in with Apple.");
      }
    } finally {
      setBusy(false);
    }
  };

  const handleFacebookAuth = () => {
    Alert.alert("Coming Soon", "Facebook authentication requires additional SDK setup.");
  };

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
      const vid = await phoneProvider.verifyPhoneNumber(phoneNumber, appVerifier);
      setVerificationId(vid);
      setIsOtpSent(true);
    } catch (err: any) {
      Alert.alert("Error", err.message || "Failed to send code.");
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!verificationId || !verificationCode || busy) return;
    setBusy(true);
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    
    try {
      const credential = PhoneAuthProvider.credential(verificationId, verificationCode);
      await signInWithCredential(auth, credential);
      await signIn({ name: "Friend" });
      router.replace("/onboarding");
    } catch (err: any) {
      Alert.alert("Error", "Invalid verification code.");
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
    <KeyboardAvoidingView 
      style={[styles.container, { backgroundColor: colors.background }]} 
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      {Platform.OS !== "web" ? (
        <FirebaseRecaptchaVerifierModal
          ref={recaptchaVerifier}
          firebaseConfig={firebaseConfig}
          attemptInvisibleVerification={true}
        />
      ) : (
        <View nativeID="recaptcha-container" />
      )}
      
      <ScrollView
        contentContainerStyle={{
          paddingTop: topPad + 20,
          paddingHorizontal: 24,
          paddingBottom: 40,
          flexGrow: 1,
        }}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInUp.duration(500)} style={styles.header}>
          <Text style={[styles.logoText, { color: colors.foreground }]}>E-mate</Text>
        </Animated.View>

        <Animated.View entering={FadeInUp.duration(500).delay(100)} style={{ marginTop: 40 }}>
          <Text style={[styles.title, { color: colors.foreground }]}>
            {authMethod === "phone" ? "Phone Login" : isLogin ? "Log in" : "Sign up"}
          </Text>
        </Animated.View>

        <Animated.View entering={FadeInUp.duration(500).delay(200)} style={{ marginTop: 32 }} layout={Layout.springify()}>
          {authMethod === "email" ? (
            <View style={styles.formGroup}>
              <View>
                <Text style={[styles.label, { color: colors.foreground }]}>Email</Text>
                <View style={[styles.inputContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <TextInput
                    placeholder="Your email"
                    placeholderTextColor={colors.mutedForeground}
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    style={[styles.input, { color: colors.foreground }]}
                  />
                </View>
              </View>

              <View>
                <Text style={[styles.label, { color: colors.foreground }]}>Password</Text>
                <View style={[styles.inputContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <TextInput
                    placeholder="Enter your password"
                    placeholderTextColor={colors.mutedForeground}
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                    style={[styles.input, { color: colors.foreground }]}
                  />
                  <Pressable onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn}>
                    <Feather name={showPassword ? "eye" : "eye-off"} size={18} color={colors.mutedForeground} />
                  </Pressable>
                </View>
              </View>

              {!isLogin && (
                <Pressable style={styles.checkboxRow} onPress={() => setAcceptTerms(!acceptTerms)}>
                  <View style={[styles.checkbox, { backgroundColor: acceptTerms ? colors.foreground : "transparent", borderColor: acceptTerms ? colors.foreground : colors.border }]}>
                    {acceptTerms && <Feather name="check" size={12} color={colors.background} />}
                  </View>
                  <Text style={[styles.checkboxText, { color: colors.foreground }]}>
                    I accept the terms and privacy policy
                  </Text>
                </Pressable>
              )}

              <Pressable
                onPress={handleEmailAuth}
                disabled={busy || !email || !password || (!isLogin && !acceptTerms)}
                style={({ pressed }) => [
                  styles.cta,
                  {
                    backgroundColor: colors.foreground,
                    opacity: (pressed || busy || !email || !password || (!isLogin && !acceptTerms)) ? 0.7 : 1,
                  },
                ]}
              >
                <Text style={[styles.ctaText, { color: colors.background }]}>
                  {busy ? "Please wait..." : isLogin ? "Log in" : "Sign up"}
                </Text>
              </Pressable>

              <View style={styles.divider}>
                <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
                <Text style={[styles.dividerText, { color: colors.mutedForeground }]}>Or {isLogin ? "Login" : "Register"} with</Text>
                <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
              </View>

              <View style={styles.socialRow}>
                <Pressable onPress={handleFacebookAuth} style={[styles.socialBtn, { borderColor: colors.border }]}>
                  <FontAwesome5 name="facebook-f" size={20} color="#1877F2" />
                </Pressable>
                <Pressable onPress={handleGoogleAuth} style={[styles.socialBtn, { borderColor: colors.border }]}>
                  <FontAwesome5 name="google" size={20} color="#DB4437" />
                </Pressable>
                <Pressable onPress={handleAppleAuth} style={[styles.socialBtn, { borderColor: colors.border }]}>
                  <FontAwesome5 name="apple" size={22} color={colors.foreground} />
                </Pressable>
              </View>

            </View>
          ) : (
            // PHONE AUTH UI
            <View style={styles.formGroup}>
              {!isOtpSent ? (
                <View style={styles.formGroup}>
                  <Text style={[styles.label, { color: colors.foreground }]}>Phone Number</Text>
                  <View style={[styles.inputContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
                    <Feather name="phone" size={18} color={colors.mutedForeground} style={{ marginRight: 10 }} />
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
                      { backgroundColor: colors.foreground, opacity: (pressed || busy || !phoneNumber) ? 0.7 : 1 },
                    ]}
                  >
                    <Text style={[styles.ctaText, { color: colors.background }]}>
                      {busy ? "Sending..." : "Send Code"}
                    </Text>
                  </Pressable>
                </View>
              ) : (
                <View style={styles.formGroup}>
                  <Text style={[styles.label, { color: colors.foreground }]}>Verification Code</Text>
                  <View style={[styles.inputContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
                    <Feather name="lock" size={18} color={colors.mutedForeground} style={{ marginRight: 10 }} />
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
                      { backgroundColor: colors.foreground, opacity: (pressed || busy || verificationCode.length < 6) ? 0.7 : 1 },
                    ]}
                  >
                    <Text style={[styles.ctaText, { color: colors.background }]}>
                      {busy ? "Verifying..." : "Verify & Log in"}
                    </Text>
                  </Pressable>
                </View>
              )}
            </View>
          )}

          {/* BOTTOM LINKS */}
          <View style={styles.bottomLinksContainer}>
            <View style={styles.toggleRow}>
              <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_500Medium" }}>
                {isLogin ? "Don't have an account?" : "Already have an account?"}
              </Text>
              <Pressable onPress={() => setIsLogin(!isLogin)} style={{ padding: 4 }}>
                <Text style={{ color: colors.foreground, fontFamily: "Inter_700Bold", textDecorationLine: "underline" }}>
                  {isLogin ? "Sign up" : "Log in"}
                </Text>
              </Pressable>
            </View>

            <View style={styles.extraLinksRow}>
              <Pressable onPress={() => setAuthMethod(authMethod === "email" ? "phone" : "email")}>
                <Text style={[styles.linkText, { color: colors.mutedForeground }]}>
                  {authMethod === "email" ? "Use mobile number" : "Use email instead"}
                </Text>
              </Pressable>
              
              <Text style={{ color: colors.border }}>•</Text>

              <Pressable onPress={handleGuest}>
                <Text style={[styles.linkText, { color: colors.mutedForeground }]}>
                  Continue as guest
                </Text>
              </Pressable>
            </View>
          </View>
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    alignItems: "center",
    justifyContent: "center",
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "rgba(150, 150, 150, 0.1)",
    alignSelf: "center",
  },
  logoText: {
    fontFamily: "Outfit_400Regular",
    fontSize: 28,
    fontStyle: "italic",
    letterSpacing: -1,
  },
  title: {
    fontFamily: "Outfit_400Regular",
    fontSize: 34,
    letterSpacing: -0.5,
  },
  formGroup: {
    gap: 20,
  },
  label: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    marginBottom: 8,
  },
  inputContainer: {
    height: 54,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
  },
  input: {
    flex: 1,
    fontFamily: "Inter_400Regular",
    fontSize: 16,
    height: "100%",
  },
  eyeBtn: {
    padding: 8,
  },
  checkboxRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: -4,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxText: {
    fontFamily: "Inter_500Medium",
    fontSize: 14,
  },
  cta: {
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
  },
  ctaText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
  },
  divider: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginVertical: 10,
  },
  dividerLine: { flex: 1, height: 1 },
  dividerText: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
  },
  socialRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 16,
  },
  socialBtn: {
    flex: 1,
    height: 56,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  bottomLinksContainer: {
    marginTop: 40,
    alignItems: "center",
    gap: 16,
  },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  extraLinksRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  linkText: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    textDecorationLine: "underline",
  },
});
