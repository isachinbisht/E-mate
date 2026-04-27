import colors from "@/constants/colors";
import { useTheme } from "@/context/ThemeContext";

/**
 * Returns the design tokens for the active theme (light or dark).
 * Theme is controlled by `ThemeProvider` which persists user preference.
 */
export function useColors() {
  const { resolved } = useTheme();
  const palette = resolved === "light" ? colors.light : colors.dark;
  return { ...palette, radius: colors.radius };
}
