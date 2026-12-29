import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";
import { Button, Text, TextInput } from "react-native-paper";
import { useRouter } from "expo-router";
import { useSignIn, useSSO } from "@clerk/expo";
import * as WebBrowser from "expo-web-browser";
import * as AuthSession from "expo-auth-session";
import { palette } from "@/constants/theme";

WebBrowser.maybeCompleteAuthSession();

export default function SignInScreen() {
  const { signIn, errors, fetchStatus } = useSignIn();
  const { startSSOFlow } = useSSO();
  const router = useRouter();
  const scheme = useColorScheme();
  const colors = scheme === "dark" ? palette.dark : palette.light;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [ssoLoading, setSsoLoading] = useState(false);

  const isBusy = fetchStatus === "fetching" || ssoLoading;

  const handleSignIn = async () => {
    setErrorMessage(null);
    if (!email.trim() || !password) {
      setErrorMessage("Please enter your email and password.");
      return;
    }
    try {
      const result = await signIn.password({
        emailAddress: email.trim(),
        password,
      });
      if (result.error) {
        setErrorMessage(result.error.message ?? "Sign in failed.");
        return;
      }
      if (signIn.status === "complete") {
        await signIn.finalize();
      } else {
        setErrorMessage("Additional verification required. Please check your email.");
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Sign in failed.");
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMessage(null);
    setSsoLoading(true);
    try {
      const redirectUrl = AuthSession.makeRedirectUri({
        scheme: "trackprogressly",
        path: "sso-callback",
      });
      const {
        createdSessionId,
        setActive,
        signIn: ssoSignIn,
        signUp: ssoSignUp,
        authSessionResult,
      } = await startSSOFlow({
        strategy: "oauth_google",
        redirectUrl,
      });
      const sessionId =
        createdSessionId ||
        ssoSignIn?.createdSessionId ||
        ssoSignUp?.createdSessionId;
      if (sessionId && setActive) {
        await setActive({ session: sessionId });
      } else {
        const msg = `Google sign-in incomplete (result: ${authSessionResult?.type ?? "unknown"}, signIn: ${ssoSignIn?.status ?? "none"}, signUp: ${ssoSignUp?.status ?? "none"}).`;
        console.error("[SSO]", msg);
        setErrorMessage(msg);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Google sign-in failed.";
      console.error("[SSO error]", msg);
      setErrorMessage(msg);
    } finally {
      setSsoLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Text
            variant="headlineMedium"
            style={[styles.title, { color: colors.text }]}
          >
            TrackProgressly
          </Text>
          <Text variant="bodyMedium" style={{ color: colors.textMuted }}>
            Small steps. Extraordinary progress.
          </Text>
        </View>

        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text variant="titleLarge" style={{ color: colors.text, fontWeight: "700" }}>
            Sign in
          </Text>

          {errorMessage || errors?.global?.[0]?.message ? (
            <View
              style={[
                styles.errorBox,
                { backgroundColor: colors.dangerSoft },
              ]}
            >
              <Text style={{ color: colors.danger, fontSize: 13 }}>
                {errorMessage ?? errors?.global?.[0]?.message}
              </Text>
            </View>
          ) : null}

          <TextInput
            label="Email"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            mode="outlined"
            disabled={isBusy}
          />

          <TextInput
            label="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            mode="outlined"
            disabled={isBusy}
          />

          <TouchableOpacity
            onPress={() => router.push("/(auth)/forgot-password")}
            style={{ alignSelf: "flex-end" }}
          >
            <Text style={{ color: colors.primary, fontSize: 13, fontWeight: "600" }}>
              Forgot password?
            </Text>
          </TouchableOpacity>

          <Button
            mode="contained"
            onPress={handleSignIn}
            loading={fetchStatus === "fetching"}
            disabled={isBusy}
            style={styles.button}
          >
            Sign in
          </Button>

          <Button
            mode="outlined"
            onPress={handleGoogleSignIn}
            loading={ssoLoading}
            disabled={isBusy}
            style={styles.button}
          >
            Continue with Google
          </Button>

          <View style={styles.footer}>
            <Text style={{ color: colors.textMuted }}>
              Don&apos;t have an account?{" "}
            </Text>
            <TouchableOpacity onPress={() => router.replace("/(auth)/sign-up")}>
              <Text style={{ color: colors.primary, fontWeight: "600" }}>
                Sign up
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 20,
  },
  header: {
    alignItems: "center",
    marginBottom: 24,
    gap: 6,
  },
  title: {
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
    gap: 14,
  },
  errorBox: {
    padding: 10,
    borderRadius: 8,
  },
  button: {
    marginTop: 4,
    borderRadius: 10,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 8,
  },
});
