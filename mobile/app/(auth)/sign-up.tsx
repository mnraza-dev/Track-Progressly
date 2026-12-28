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
import { useSignUp } from "@clerk/expo";
import { palette } from "@/constants/theme";

export default function SignUpScreen() {
  const { signUp, fetchStatus } = useSignUp();
  const router = useRouter();
  const scheme = useColorScheme();
  const colors = scheme === "dark" ? palette.dark : palette.light;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [pendingVerification, setPendingVerification] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isBusy = fetchStatus === "fetching";

  const handleSignUp = async () => {
    setErrorMessage(null);
    if (!email.trim() || !password) {
      setErrorMessage("Please enter your email and password.");
      return;
    }
    try {
      const result = await signUp.password({
        emailAddress: email.trim(),
        password,
      });
      if (result.error) {
        setErrorMessage(result.error.message ?? "Sign up failed.");
        return;
      }
      await signUp.verifications.sendEmailCode();
      setPendingVerification(true);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Sign up failed.");
    }
  };

  const handleVerify = async () => {
    setErrorMessage(null);
    if (!code.trim()) {
      setErrorMessage("Enter the verification code sent to your email.");
      return;
    }
    try {
      const result = await signUp.verifications.verifyEmailCode({
        code: code.trim(),
      });
      if (result.error) {
        setErrorMessage(result.error.message ?? "Verification failed.");
        return;
      }
      if (signUp.status === "complete") {
        await signUp.finalize();
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Verification failed.",
      );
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
            Create your learning workspace
          </Text>
        </View>

        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text variant="titleLarge" style={{ color: colors.text, fontWeight: "700" }}>
            {pendingVerification ? "Verify email" : "Create account"}
          </Text>

          {errorMessage ? (
            <View
              style={[styles.errorBox, { backgroundColor: colors.dangerSoft }]}
            >
              <Text style={{ color: colors.danger, fontSize: 13 }}>
                {errorMessage}
              </Text>
            </View>
          ) : null}

          {!pendingVerification ? (
            <>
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
              <Button
                mode="contained"
                onPress={handleSignUp}
                loading={isBusy}
                disabled={isBusy}
                style={styles.button}
              >
                Create account
              </Button>
            </>
          ) : (
            <>
              <Text variant="bodySmall" style={{ color: colors.textMuted }}>
                We sent a 6-digit verification code to {email}.
              </Text>
              <TextInput
                label="Verification code"
                value={code}
                onChangeText={setCode}
                keyboardType="number-pad"
                mode="outlined"
                disabled={isBusy}
              />
              <Button
                mode="contained"
                onPress={handleVerify}
                loading={isBusy}
                disabled={isBusy}
                style={styles.button}
              >
                Verify &amp; Continue
              </Button>
            </>
          )}

          <View style={styles.footer}>
            <Text style={{ color: colors.textMuted }}>
              Already have an account?{" "}
            </Text>
            <TouchableOpacity onPress={() => router.replace("/(auth)/sign-in")}>
              <Text style={{ color: colors.primary, fontWeight: "600" }}>
                Sign in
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
