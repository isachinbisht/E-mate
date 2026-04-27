import React, { useMemo } from "react";
import { StyleSheet, View } from "react-native";

type Props = {
  density?: number;
  opacity?: number;
};

// lightweight noise: scattered semi-transparent dots, deterministic per mount
export function NoiseOverlay({ density = 80, opacity = 0.08 }: Props) {
  const dots = useMemo(() => {
    const arr: { top: string; left: string; size: number; o: number }[] = [];
    let seed = 1;
    const rand = () => {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };
    for (let i = 0; i < density; i++) {
      arr.push({
        top: `${rand() * 100}%`,
        left: `${rand() * 100}%`,
        size: 1 + Math.floor(rand() * 2),
        o: 0.3 + rand() * 0.7,
      });
    }
    return arr;
  }, [density]);

  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity }]}>
      {dots.map((d, i) => (
        <View
          key={i}
          style={{
            position: "absolute",
            top: d.top as any,
            left: d.left as any,
            width: d.size,
            height: d.size,
            backgroundColor: "#ffffff",
            opacity: d.o,
            borderRadius: 1,
          }}
        />
      ))}
    </View>
  );
}
