import React, { useEffect, useState } from "react";
import { ActivityIndicator, useColorScheme, View } from "react-native";
import { Button, Text } from "react-native-paper";
import { Stack, useRouter, useSegments } from "expo-router";
import { useAuth } from "@clerk/expo";
import * as SecureStore from "expo-secure-store";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AppProviders } from "@/providers/AppProviders";
import { palette } from "@/constants/theme";
import { ONBOARDING_KEY } from "@/app/(auth)/onboarding";

function AuthGate() {
  const { isLoaded, isSignedIn } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const scheme = useColorScheme();
  const colors = scheme === "dark" ? palette.dark : palette.light;

  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    if (isLoaded) return;
    const timer = setTimeout(() => setTimedOut(true), 8000);
    return () => clearTimeout(timer);
  }, [isLoaded]);

  useEffect(() => {
    if (!isLoaded) return;
    const inAuthGroup = segments[0] === "(auth)";
    if (!isSignedIn && !inAuthGroup) {
      SecureStore.getItemAsync(ONBOARDING_KEY)
        .then((seen) => {
          router.replace(seen ? "/(auth)/sign-in" : "/(auth)/onboarding");
        })
        .catch(() => {
          router.replace("/(auth)/onboarding");
        });
    } else if (isSignedIn && inAuthGroup) {
      router.replace("/(tabs)");
    }
  }, [isLoaded, isSignedIn, segments, router]);

  if (!isLoaded && !timedOut) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: colors.background,
          padding: 24,
          gap: 12,
        }}
      >
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={{ color: colors.textMuted }}>Loading TrackProgressly...</Text>
      </View>
    );
  }

  if (!isLoaded && timedOut) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: colors.background,
          padding: 24,
          gap: 12,
        }}
      >
        <Text style={{ color: colors.text, textAlign: "center" }}>
          Taking longer than usual to initialize authentication. Check your
          internet connection.
        </Text>
        <Button mode="contained" onPress={() => router.replace("/(auth)/sign-in")}>
          Continue to Sign In
        </Button>
      </View>
    );
  }

  const inAuthGroup = segments[0] === "(auth)";
  if (!isSignedIn && !inAuthGroup) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: colors.background,
        }}
      >
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.text,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="(auth)" options={{ headerShown: false }} />
      <Stack.Screen
        name="course/[courseId]"
        options={{ title: "Course", headerBackTitle: "Back" }}
      />
      <Stack.Screen
        name="course/new"
        options={{ title: "Import Course", presentation: "modal" }}
      />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AppProviders>
        <AuthGate />
      </AppProviders>
    </SafeAreaProvider>
  );
}
