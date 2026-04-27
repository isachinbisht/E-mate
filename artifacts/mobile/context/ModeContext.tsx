import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

import type { Mode } from "@/constants/data";

type ModeCtx = {
  mode: Mode;
  setMode: (m: Mode) => void;
  ready: boolean;
};

const Ctx = createContext<ModeCtx | null>(null);
const KEY = "emate.mode";

export function ModeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<Mode>("medium");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const v = await AsyncStorage.getItem(KEY);
        if (v === "easy" || v === "medium" || v === "hard") {
          setModeState(v);
        }
      } catch {
        // ignore
      }
      setReady(true);
    })();
  }, []);

  const setMode = useCallback((m: Mode) => {
    setModeState(m);
    AsyncStorage.setItem(KEY, m).catch(() => {});
  }, []);

  return <Ctx.Provider value={{ mode, setMode, ready }}>{children}</Ctx.Provider>;
}

export function useMode() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useMode must be used within ModeProvider");
  return v;
}
