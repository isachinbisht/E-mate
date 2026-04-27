import * as Speech from "expo-speech";
import { Platform } from "react-native";

let recognition: any | null = null;

export function isSttSupported(): boolean {
  if (Platform.OS !== "web") return false;
  if (typeof window === "undefined") return false;
  const w = window as any;
  return !!(w.SpeechRecognition || w.webkitSpeechRecognition);
}

export function startListening(handlers: {
  onResult: (text: string, isFinal: boolean) => void;
  onEnd?: () => void;
  onError?: (err: string) => void;
}): () => void {
  if (!isSttSupported()) {
    handlers.onError?.("voice-input-unsupported");
    return () => {};
  }
  const w = window as any;
  const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
  if (recognition) {
    try {
      recognition.stop();
    } catch {}
  }
  recognition = new Ctor();
  recognition.continuous = false;
  recognition.interimResults = true;
  recognition.lang = "en-IN";
  recognition.onresult = (event: any) => {
    let interim = "";
    let final = "";
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const r = event.results[i];
      if (r.isFinal) final += r[0].transcript;
      else interim += r[0].transcript;
    }
    if (final) handlers.onResult(final, true);
    else if (interim) handlers.onResult(interim, false);
  };
  recognition.onend = () => handlers.onEnd?.();
  recognition.onerror = (e: any) => handlers.onError?.(String(e?.error ?? "error"));
  try {
    recognition.start();
  } catch (e) {
    handlers.onError?.(String(e));
  }
  return () => {
    try {
      recognition?.stop();
    } catch {}
    recognition = null;
  };
}

export function speak(text: string, opts?: { voice?: string }) {
  Speech.stop();
  Speech.speak(text, {
    rate: Platform.OS === "ios" ? 0.5 : 1.0,
    pitch: 1.05,
    language: "en-IN",
    voice: opts?.voice,
  });
}

export function stopSpeaking() {
  Speech.stop();
}
