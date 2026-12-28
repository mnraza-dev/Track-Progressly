import React from "react";
import { useColorScheme } from "react-native";
import { ClerkProvider } from "@clerk/expo";
import { tokenCache } from "@clerk/expo/token-cache";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { PaperProvider } from "react-native-paper";
import { darkPaperTheme, lightPaperTheme } from "@/constants/theme";

const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY ?? "";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 2,
      refetchOnWindowFocus: true,
    },
  },
});

export function AppProviders({ children }: { children: React.ReactNode }) {
  const colorScheme = useColorScheme();
  const paperTheme =
    colorScheme === "dark" ? darkPaperTheme : lightPaperTheme;

  return (
    <ClerkProvider publishableKey={publishableKey} tokenCache={tokenCache}>
      <QueryClientProvider client={queryClient}>
        <PaperProvider theme={paperTheme}>{children}</PaperProvider>
      </QueryClientProvider>
    </ClerkProvider>
  );
}
