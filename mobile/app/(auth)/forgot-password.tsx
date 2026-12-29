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
import { useSignIn } from "@clerk/expo";
import { palette } from "@/constants/theme";

export default function ForgotPasswordScreen() {
  const { signIn } = useSignIn();
  const router = useRouter();
  const scheme = useColorScheme();
  const colors = scheme === "dark" ? palette.dark : palette.light;

  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSendCode = async () => {
    setErrorMessage(null);
    if (!email.trim()) {
      setErrorMessage("Please enter your email address.");
      return;
    }
    setBusy(true);
    try {
      const res = await signIn.create({ identifier: email.trim() });
      if (res.error) {
        setErrorMessage(res.error.message ?? "Could not start password reset.");
        return;
      }
      await signIn.resetPasswordEmailCode.sendCode();
      setCodeSent(true);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Could not send reset code.",
      );
    } finally {
      setBusy(false);
    }
  };

  const handleReset = async () => {
    setErrorMessage(null);
    if (!code.trim() || !newPassword) {
      setErrorMessage("Enter the verification code and your new password.");
      return;
    }
    setBusy(true);
    try {
      const verifyRes = await signIn.resetPasswordEmailCode.verifyCode({
        code: code.trim(),
      });
      if (verifyRes.error) {
        setErrorMessage(verifyRes.error.message ?? "Invalid code.");
        return;
      }
      const submitRes = await signIn.resetPasswordEmailCode.submitPassword({
        password: newPassword,
      });
      if (submitRes.error) {
        setErrorMessage(submitRes.error.message ?? "Could not update password.");
        return;
      }
      if (signIn.status === "complete") {
        await signIn.finalize();
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Password reset failed.",
      );
    } finally {
      setBusy(false);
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
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text variant="titleLarge" style={{ color: colors.text, fontWeight: "700" }}>
            Reset your password
          </Text>
          <Text variant="bodySmall" style={{ color: colors.textMuted }}>
            {codeSent
              ? `Enter the 6-digit code sent to ${email} and choose a new password.`
              : "Enter the email on your account and we'll send a reset code."}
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

          {!codeSent ? (
            <>
              <TextInput
                label="Email address"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
                mode="outlined"
                disabled={busy}
              />
              <Button
                mode="contained"
                onPress={handleSendCode}
                loading={busy}
                disabled={busy}
              >
                Send reset code
              </Button>
            </>
          ) : (
            <>
              <TextInput
                label="Verification code"
                value={code}
                onChangeText={setCode}
                keyboardType="number-pad"
                mode="outlined"
                disabled={busy}
              />
              <TextInput
                label="New password"
                value={newPassword}
                onChangeText={setNewPassword}
                secureTextEntry
                mode="outlined"
                disabled={busy}
              />
              <Button
                mode="contained"
                onPress={handleReset}
                loading={busy}
                disabled={busy}
              >
                Reset password
              </Button>
            </>
          )}

          <TouchableOpacity
            onPress={() => router.replace("/(auth)/sign-in")}
            style={styles.backLink}
          >
            <Text style={{ color: colors.primary, fontWeight: "600" }}>
              Back to sign in
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { flexGrow: 1, justifyContent: "center", padding: 20 },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
    gap: 14,
  },
  errorBox: { padding: 10, borderRadius: 8 },
  backLink: { alignItems: "center", marginTop: 6 },
});
