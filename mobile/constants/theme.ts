import { MD3DarkTheme, MD3LightTheme } from "react-native-paper";

export const palette = {
  light: {
    background: "#FAF8F5",
    surface: "#FFFFFF",
    surfaceElevated: "#F3EFEA",
    border: "#E6E0D8",
    text: "#1A1917",
    textMuted: "#6E6A63",
    primary: "#D97706",
    primarySoft: "#FEF3C7",
    success: "#16A34A",
    successSoft: "#DCFCE7",
    danger: "#DC2626",
    dangerSoft: "#FEE2E2",
    info: "#2563EB",
    infoSoft: "#DBEAFE",
  },
  dark: {
    background: "#121110",
    surface: "#1C1B19",
    surfaceElevated: "#262421",
    border: "#33302B",
    text: "#F5F2ED",
    textMuted: "#A39E95",
    primary: "#F59E0B",
    primarySoft: "#451A03",
    success: "#22C55E",
    successSoft: "#052E16",
    danger: "#EF4444",
    dangerSoft: "#450A0A",
    info: "#60A5FA",
    infoSoft: "#172554",
  },
};

export const lightPaperTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: palette.light.primary,
    background: palette.light.background,
    surface: palette.light.surface,
    surfaceVariant: palette.light.surfaceElevated,
    onSurface: palette.light.text,
    onSurfaceVariant: palette.light.textMuted,
    outline: palette.light.border,
    error: palette.light.danger,
  },
};

export const darkPaperTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: palette.dark.primary,
    background: palette.dark.background,
    surface: palette.dark.surface,
    surfaceVariant: palette.dark.surfaceElevated,
    onSurface: palette.dark.text,
    onSurfaceVariant: palette.dark.textMuted,
    outline: palette.dark.border,
    error: palette.dark.danger,
  },
};
