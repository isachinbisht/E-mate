import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from "@expo-google-fonts/inter";
import {
  Outfit_400Regular,
  Outfit_500Medium,
  Outfit_600SemiBold,
  Outfit_700Bold,
  Outfit_800ExtraBold,
} from "@expo-google-fonts/outfit";
import { useFonts } from "expo-font";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack, router, useSegments } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useRef } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { ErrorBoundary } from "@/components/ErrorBoundary";
import { ModeProvider } from "@/context/ModeContext";
import { ThemeProvider, useTheme } from "@/context/ThemeContext";
import { UserProvider, useUser } from "@/context/UserContext";
import { useColors } from "@/hooks/useColors";
import { AuthProvider, useAuth } from "@/lib/auth";

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();

function AuthBridge() {
  const { user: authUser, isAuthenticated, isLoading } = useAuth();
  const { user, signIn, signOut } = useUser();
  const lastSyncedId = useRef<string | null>(null);

  useEffect(() => {
    if (isLoading) return;
    if (isAuthenticated && authUser) {
      if (lastSyncedId.current === authUser.id) return;
      const display =
        [authUser.firstName, authUser.lastName].filter(Boolean).join(" ").trim() ||
        authUser.email?.split("@")[0] ||
        "Friend";
      if (!user || user.isGuest || user.email !== (authUser.email ?? undefined)) {
        signIn({ name: display, email: authUser.email ?? undefined });
      }
      lastSyncedId.current = authUser.id;
    } else {
      lastSyncedId.current = null;
      if (user && !user.isGuest) {
        signOut();
      }
    }
  }, [authUser, isAuthenticated, isLoading, user, signIn, signOut]);

  return null;
}

function AuthGate() {
    const { user, hydrated, hasSeenWelcome } = useUser();
    const segments = useSegments();
  
    useEffect(() => {
      if (!hydrated) return;
      const top = segments[0];
      const isAuthScreen = top === "login" || top === "onboarding" || top === "welcome";
      if (!user && !isAuthScreen) {
        if (hasSeenWelcome) {
          router.replace("/login");
        } else {
          router.replace("/welcome");
        }
      } else if (user && !user.onboarded && top !== "onboarding") {
      router.replace("/onboarding");
    } else if (user && user.onboarded && (top === "login" || top === "onboarding")) {
      router.replace("/");
    }
  }, [user, hydrated, segments]);

  return null;
}

function RootLayoutNav() {
  const colors = useColors();
  const { resolved } = useTheme();
  return (
    <>
      <StatusBar style={resolved === "light" ? "dark" : "light"} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
          animation: "fade",
        }}
      >
        <Stack.Screen name="welcome" />
        <Stack.Screen name="login" />
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="index" />
        <Stack.Screen name="paper" />
        <Stack.Screen name="notes" />
        <Stack.Screen name="ask" />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Outfit_400Regular,
    Outfit_500Medium,
    Outfit_600SemiBold,
    Outfit_700Bold,
    Outfit_800ExtraBold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) return null;

  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <QueryClientProvider client={queryClient}>
          <GestureHandlerRootView style={{ flex: 1 }}>
            <KeyboardProvider>
              <ThemeProvider>
                <AuthProvider>
                  <UserProvider>
                    <AuthBridge />
                    <ModeProvider>
                      <AuthGate />
                      <RootLayoutNav />
                    </ModeProvider>
                  </UserProvider>
                </AuthProvider>
              </ThemeProvider>
            </KeyboardProvider>
          </GestureHandlerRootView>
        </QueryClientProvider>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}
