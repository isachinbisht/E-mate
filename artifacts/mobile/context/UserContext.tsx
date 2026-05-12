import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

const STORAGE_KEY = "@emate/user/v2";

export type StudyTrack =
  | "school"
  | "jee"
  | "neet"
  | "upsc"
  | "college"
  | "skill";

export type UserProfile = {
  name: string;
  email?: string;
  isGuest: boolean;
  classLevel?: string;
  course?: string;
  board?: string;
  subjects?: string[];
  goal?: string;
  track?: StudyTrack;
  onboarded: boolean;
};

type UserContextValue = {
  user: UserProfile | null;
  hydrated: boolean;
  signIn: (info: { name: string; email?: string }) => Promise<void>;
  continueAsGuest: () => Promise<void>;
  signOut: () => Promise<void>;
  updateProfile: (patch: Partial<UserProfile>) => Promise<void>;
  isGuest: boolean;
  isPremiumUnlocked: boolean;
  hasSeenWelcome: boolean;
  markWelcomeSeen: () => Promise<void>;
};

const UserContext = createContext<UserContextValue | null>(null);

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [hasSeenWelcome, setHasSeenWelcome] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [userRaw, welcomeRaw] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEY),
          AsyncStorage.getItem("@emate/welcome_seen"),
        ]);
        if (userRaw) setUser(JSON.parse(userRaw) as UserProfile);
        if (welcomeRaw === "true") setHasSeenWelcome(true);
      } catch {
        // ignore
      } finally {
        setHydrated(true);
      }
    })();
  }, []);

  const markWelcomeSeen = useCallback(async () => {
    setHasSeenWelcome(true);
    await AsyncStorage.setItem("@emate/welcome_seen", "true");
  }, []);

  const persist = useCallback(async (next: UserProfile | null) => {
    setUser(next);
    if (next) await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    else await AsyncStorage.removeItem(STORAGE_KEY);
  }, []);

  const signIn = useCallback(
    async ({ name, email }: { name: string; email?: string }) => {
      await persist({
        name,
        email,
        isGuest: false,
        onboarded: false,
      });
    },
    [persist],
  );

  const continueAsGuest = useCallback(async () => {
    await persist({
      name: "Guest",
      isGuest: true,
      onboarded: false,
    });
  }, [persist]);

  const signOut = useCallback(async () => {
    await persist(null);
  }, [persist]);

  const updateProfile = useCallback(
    async (patch: Partial<UserProfile>) => {
      if (!user) return;
      await persist({ ...user, ...patch });
    },
    [user, persist],
  );

  const value: UserContextValue = {
    user,
    hydrated,
    signIn,
    continueAsGuest,
    signOut,
    updateProfile,
    isGuest: !!user?.isGuest,
    isPremiumUnlocked: !!user && !user.isGuest,
    hasSeenWelcome,
    markWelcomeSeen,
  };

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("useUser must be used inside UserProvider");
  return ctx;
}
