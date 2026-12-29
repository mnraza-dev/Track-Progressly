import React, { useState } from "react";
import {
  StyleSheet,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Text } from "react-native-paper";
import { useRouter } from "expo-router";
import * as SecureStore from "expo-secure-store";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { ArrowLeft, BarChart2 } from "lucide-react-native";
import { palette } from "@/constants/theme";

export const ONBOARDING_KEY = "trackprogressly_onboarding_seen";

const STEPS = [
  {
    title: "Your courses, one\nclear path",
    subtitle:
      "Bring your YouTube playlists together and see every lesson in order.",
    cta: "Continue",
  },
  {
    title: "Pick up at the\nnext lesson",
    subtitle:
      "Keep each course in order and jump back in right where you left off.",
    cta: "Continue",
  },
  {
    title: "Small lessons,\nlasting momentum",
    subtitle:
      "Mark lessons complete, build a learning streak, and see your course progress add up.",
    cta: "Get started",
  },
];

function StepIllustration({
  step,
  primary,
  success,
  border,
  surfaceElevated,
}: {
  step: number;
  primary: string;
  success: string;
  border: string;
  surfaceElevated: string;
}) {
  if (step === 0) {
    return (
      <Svg width={240} height={160} viewBox="0 0 240 160">
        <Rect
          x={10}
          y={10}
          width={220}
          height={140}
          rx={20}
          fill={surfaceElevated}
        />
        <Path
          d="M 45 115 C 85 105, 95 75, 120 75 C 145 75, 160 45, 195 40"
          stroke={primary}
          strokeWidth={3}
          fill="none"
        />
        <Circle cx={45} cy={115} r={8} fill={success} />
        <Circle cx={120} cy={75} r={8} fill="#FFFFFF" stroke={primary} strokeWidth={3} />
        <Circle cx={195} cy={40} r={8} fill="#FFFFFF" stroke={primary} strokeWidth={3} />
      </Svg>
    );
  }
  if (step === 1) {
    return (
      <Svg width={240} height={160} viewBox="0 0 240 160">
        <Rect
          x={10}
          y={10}
          width={220}
          height={140}
          rx={20}
          fill={surfaceElevated}
        />
        <Path d="M 52 45 L 52 115" stroke={border} strokeWidth={2} />
        <Circle cx={52} cy={45} r={9} fill={success} />
        <Circle cx={52} cy={80} r={8} fill="#FFFFFF" stroke={primary} strokeWidth={2.5} />
        <Circle cx={52} cy={115} r={8} fill="#FFFFFF" stroke={border} strokeWidth={2} />
        <Rect x={74} y={33} width={128} height={24} rx={8} fill="#FFFFFF" stroke={border} strokeWidth={1.5} />
        <Rect x={74} y={68} width={128} height={24} rx={8} fill="#FFFFFF" stroke={primary} strokeWidth={2} />
        <Rect x={74} y={103} width={128} height={24} rx={8} fill="#FFFFFF" stroke={border} strokeWidth={1.5} />
      </Svg>
    );
  }
  return (
    <Svg width={240} height={160} viewBox="0 0 240 160">
      <Rect
        x={10}
        y={10}
        width={220}
        height={140}
        rx={20}
        fill={surfaceElevated}
      />
      <Rect x={35} y={28} width={170} height={104} rx={14} fill="#FFFFFF" stroke={border} strokeWidth={2} />
      <Circle cx={62} cy={62} r={9} fill={success} />
      <Circle cx={88} cy={62} r={9} fill={success} />
      <Circle cx={114} cy={62} r={9} fill={success} />
      <Circle cx={140} cy={62} r={9} fill="none" stroke={border} strokeWidth={2} />
      <Circle cx={166} cy={62} r={9} fill="none" stroke={border} strokeWidth={2} />
      <Path
        d="M 56 105 Q 90 88, 120 100 T 182 88"
        stroke={primary}
        strokeWidth={2.5}
        fill="none"
      />
      <Circle cx={182} cy={88} r={6} fill={success} />
    </Svg>
  );
}

export default function OnboardingScreen() {
  const [step, setStep] = useState(0);
  const router = useRouter();
  const scheme = useColorScheme();
  const colors = scheme === "dark" ? palette.dark : palette.light;

  const finishOnboarding = async (target: "/(auth)/sign-up" | "/(auth)/sign-in") => {
    await SecureStore.setItemAsync(ONBOARDING_KEY, "true").catch(() => {});
    router.replace(target);
  };

  const current = STEPS[step];

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <View style={styles.topBar}>
        {step > 0 ? (
          <TouchableOpacity
            onPress={() => setStep((s) => s - 1)}
            style={styles.iconBtn}
          >
            <ArrowLeft size={20} color={colors.text} />
          </TouchableOpacity>
        ) : (
          <View style={styles.iconBtn} />
        )}

        <View style={styles.brandRow}>
          <View style={[styles.logoBox, { backgroundColor: colors.primary }]}>
            <BarChart2 size={16} color="#FFFFFF" />
          </View>
          <Text variant="titleMedium" style={{ color: colors.text, fontWeight: "700" }}>
            TrackProgressly
          </Text>
        </View>

        {step < STEPS.length - 1 ? (
          <TouchableOpacity onPress={() => finishOnboarding("/(auth)/sign-in")}>
            <Text style={{ color: colors.textMuted, fontWeight: "600" }}>
              Skip
            </Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.iconBtn} />
        )}
      </View>

      <View style={styles.center}>
        <StepIllustration
          step={step}
          primary={colors.primary}
          success={colors.success}
          border={colors.border}
          surfaceElevated={colors.surfaceElevated}
        />

        <View style={styles.copy}>
          <Text
            variant="headlineMedium"
            style={[styles.title, { color: colors.text }]}
          >
            {current.title}
          </Text>
          <Text
            variant="bodyMedium"
            style={{ color: colors.textMuted, textAlign: "center", lineHeight: 22 }}
          >
            {current.subtitle}
          </Text>
        </View>

        <View style={styles.dotsRow}>
          {STEPS.map((_, idx) => (
            <View
              key={idx}
              style={[
                styles.dot,
                {
                  backgroundColor:
                    idx === step ? colors.primary : colors.border,
                },
              ]}
            />
          ))}
          <Text variant="labelSmall" style={{ color: colors.textMuted, marginLeft: 6 }}>
            {step + 1} of {STEPS.length}
          </Text>
        </View>
      </View>

      <View style={styles.footer}>
        <Button
          mode="contained"
          onPress={() => {
            if (step < STEPS.length - 1) {
              setStep((s) => s + 1);
            } else {
              void finishOnboarding("/(auth)/sign-up");
            }
          }}
          style={styles.cta}
          contentStyle={{ height: 48 }}
        >
          {current.cta}
        </Button>

        <TouchableOpacity
          onPress={() => void finishOnboarding("/(auth)/sign-in")}
          style={styles.signInLink}
        >
          <Text style={{ color: colors.textMuted }}>
            Already have an account?{" "}
            <Text style={{ color: colors.primary, fontWeight: "700" }}>
              Sign in
            </Text>
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingVertical: 12,
    justifyContent: "space-between",
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  iconBtn: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  logoBox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  center: {
    alignItems: "center",
    gap: 24,
  },
  copy: {
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 8,
  },
  title: {
    fontWeight: "800",
    textAlign: "center",
    letterSpacing: -0.5,
  },
  dotsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  footer: {
    gap: 14,
    paddingBottom: 12,
  },
  cta: {
    borderRadius: 14,
  },
  signInLink: {
    alignItems: "center",
    paddingVertical: 6,
  },
});
