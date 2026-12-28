import React from "react";
import { Platform, StyleSheet, useColorScheme, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Tabs } from "expo-router";
import { BlurView } from "expo-blur";
import {
  BookOpen,
  FileText,
  Home,
  Settings,
  Sparkles,
  Target,
} from "lucide-react-native";
import { palette } from "@/constants/theme";

export default function TabLayout() {
  const scheme = useColorScheme();
  const colors = scheme === "dark" ? palette.dark : palette.light;
  const insets = useSafeAreaInsets();

  const renderIcon = (Icon: typeof Home, focused: boolean) => (
    <View
      style={[
        styles.iconPill,
        focused && { backgroundColor: colors.primarySoft },
      ]}
    >
      <Icon
        color={focused ? colors.primary : colors.textMuted}
        size={20}
        strokeWidth={focused ? 2.4 : 1.8}
      />
    </View>
  );

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarShowLabel: true,
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "600",
          marginTop: 2,
        },
        tabBarItemStyle: {
          justifyContent: "center",
          alignItems: "center",
        },
        tabBarBackground: () => (
          <BlurView
            intensity={70}
            tint={scheme === "dark" ? "dark" : "light"}
            style={StyleSheet.absoluteFill}
          />
        ),
        tabBarStyle: {
          position: "absolute",
          left: 16,
          right: 16,
          bottom: Math.max(insets.bottom, 12),
          height: 64,
          borderRadius: 24,
          overflow: "hidden",
          backgroundColor: "transparent",
          borderTopWidth: 1,
          borderWidth: 1,
          borderColor: colors.border,
          paddingTop: 6,
          paddingBottom: Platform.OS === "android" ? 6 : 6,
          elevation: 10,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.14,
          shadowRadius: 12,
        },
        headerStyle: { backgroundColor: colors.primary },
        headerTintColor: "#FFFFFF",
        headerRight: () => (
          <View style={styles.headerBadge}>
            <Sparkles size={16} color="#FFFFFF" />
          </View>
        ),
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Dashboard",
          tabBarIcon: ({ focused }) => renderIcon(Home, focused),
        }}
      />
      <Tabs.Screen
        name="courses"
        options={{
          title: "Courses",
          tabBarIcon: ({ color, focused }) =>
            renderIcon(BookOpen, focused),
        }}
      />
      <Tabs.Screen
        name="goals"
        options={{
          title: "Goals",
          tabBarIcon: ({ color, focused }) =>
            renderIcon(Target, focused),
        }}
      />
      <Tabs.Screen
        name="notes"
        options={{
          title: "Notes",
          tabBarIcon: ({ color, focused }) =>
            renderIcon(FileText, focused),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: "Settings",
          tabBarIcon: ({ color, focused }) =>
            renderIcon(Settings, focused),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  iconPill: {
    paddingHorizontal: 12,
    paddingVertical: 3,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  headerBadge: {
    marginRight: 16,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
});
