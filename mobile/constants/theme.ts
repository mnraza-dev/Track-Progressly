import { MD3DarkTheme, MD3LightTheme } from "react-native-paper";

export const palette = {
  light: {
    background: "#FAFAFA",
    surface: "rgba(255, 255, 255, 0.86)",
    surfaceElevated: "rgba(244, 244, 245, 0.75)",
    border: "rgba(228, 228, 231, 0.9)",
    text: "#09090B",
    textMuted: "#71717A",
    primary: "#EA580C",
    primarySoft: "rgba(234, 88, 12, 0.12)",
    success: "#16A34A",
    successSoft: "rgba(22, 163, 74, 0.12)",
    danger: "#DC2626",
    dangerSoft: "rgba(220, 38, 38, 0.12)",
    info: "#2563EB",
    infoSoft: "rgba(37, 99, 235, 0.12)",
  },
  dark: {
    background: "#0A0A0A",
    surface: "rgba(24, 24, 27, 0.78)",
    surfaceElevated: "rgba(39, 39, 42, 0.65)",
    border: "rgba(255, 255, 255, 0.1)",
    text: "#FAFAFA",
    textMuted: "#A1A1AA",
    primary: "#F59E0B",
    primarySoft: "rgba(245, 158, 11, 0.16)",
    success: "#22C55E",
    successSoft: "rgba(34, 197, 94, 0.16)",
    danger: "#EF4444",
    dangerSoft: "rgba(239, 68, 68, 0.16)",
    info: "#60A5FA",
    infoSoft: "rgba(96, 165, 250, 0.16)",
  },
};

export const lightPaperTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: palette.light.primary,
    background: palette.light.background,
    surface: "#FFFFFF",
    surfaceVariant: "#F4F4F5",
    onSurface: palette.light.text,
    onSurfaceVariant: palette.light.textMuted,
    outline: "#E4E4E7",
    error: palette.light.danger,
  },
};

export const darkPaperTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: palette.dark.primary,
    background: palette.dark.background,
    surface: "#18181B",
    surfaceVariant: "#27272A",
    onSurface: palette.dark.text,
    onSurfaceVariant: palette.dark.textMuted,
    outline: "rgba(255, 255, 255, 0.12)",
    error: palette.dark.danger,
  },
};
