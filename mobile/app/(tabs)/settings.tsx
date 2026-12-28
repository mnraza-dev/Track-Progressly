import React, { useEffect, useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  useColorScheme,
  View,
} from "react-native";
import { Button, Switch, Text, TextInput } from "react-native-paper";
import { useAuth, useUser } from "@clerk/expo";
import { palette } from "@/constants/theme";
import { useInvalidateWorkspace, useWorkspace } from "@/hooks/useWorkspace";
import {
  cancelDailyStudyReminder,
  isDailyReminderScheduled,
  scheduleDailyStudyReminder,
} from "@/lib/notifications";
import { updateProfile } from "@/lib/supabase";

export default function SettingsScreen() {
  const { signOut } = useAuth();
  const { user } = useUser();
  const { workspace, db, userId } = useWorkspace();
  const invalidate = useInvalidateWorkspace();
  const scheme = useColorScheme();
  const colors = scheme === "dark" ? palette.dark : palette.light;

  const [displayName, setDisplayName] = useState("");
  const [dailyMinutes, setDailyMinutes] = useState("30");
  const [autoComplete, setAutoComplete] = useState(false);
  const [weekendRest, setWeekendRest] = useState(false);
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDisplayName(workspace.profile.display_name || "");
    setDailyMinutes(String(workspace.profile.daily_minutes || 30));
    setAutoComplete(Boolean(workspace.profile.auto_complete));
    setWeekendRest(Boolean(workspace.profile.weekend_rest));
  }, [workspace.profile]);

  useEffect(() => {
    isDailyReminderScheduled().then(setReminderEnabled).catch(() => {});
  }, []);

  const handleToggleReminder = async (next: boolean) => {
    if (next) {
      const ok = await scheduleDailyStudyReminder(20, 0);
      if (!ok) {
        Alert.alert(
          "Permission required",
          "Enable notifications in Android Settings to receive daily study reminders.",
        );
        return;
      }
      setReminderEnabled(true);
    } else {
      await cancelDailyStudyReminder();
      setReminderEnabled(false);
    }
  };

  const handleSave = async () => {
    const mins = parseInt(dailyMinutes, 10);
    if (!Number.isFinite(mins) || mins < 1) {
      Alert.alert("Invalid value", "Daily minutes must be at least 1.");
      return;
    }
    setSaving(true);
    try {
      await updateProfile(db, userId, {
        display_name: displayName.trim(),
        timezone: workspace.profile.timezone || "Asia/Kolkata",
        daily_minutes: mins,
        auto_complete: autoComplete,
        weekend_rest: weekendRest,
      });
      await invalidate();
      Alert.alert("Saved", "Your preferences have been updated.");
    } catch (err) {
      Alert.alert(
        "Error",
        err instanceof Error ? err.message : "Could not save profile.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = () => {
    Alert.alert("Sign out", "Sign out of TrackProgressly?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign out",
        style: "destructive",
        onPress: () => signOut(),
      },
    ]);
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={styles.container}
    >
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <Text variant="titleMedium" style={{ color: colors.text, fontWeight: "700" }}>
          Account
        </Text>
        <Text variant="bodyMedium" style={{ color: colors.textMuted }}>
          {user?.primaryEmailAddress?.emailAddress ?? "Signed in"}
        </Text>
      </View>

      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <Text variant="titleMedium" style={{ color: colors.text, fontWeight: "700" }}>
          Learning Preferences
        </Text>
        <TextInput
          label="Display name"
          value={displayName}
          onChangeText={setDisplayName}
          mode="outlined"
        />
        <TextInput
          label="Daily target (minutes)"
          value={dailyMinutes}
          onChangeText={setDailyMinutes}
          keyboardType="number-pad"
          mode="outlined"
        />
        <View style={styles.switchRow}>
          <Text style={{ color: colors.text, flex: 1 }}>
            Auto-complete lessons at end
          </Text>
          <Switch value={autoComplete} onValueChange={setAutoComplete} />
        </View>
        <View style={styles.switchRow}>
          <Text style={{ color: colors.text, flex: 1 }}>
            Weekend rest days
          </Text>
          <Switch value={weekendRest} onValueChange={setWeekendRest} />
        </View>
        <View style={styles.switchRow}>
          <Text style={{ color: colors.text, flex: 1 }}>
            Daily study reminder (8:00 PM)
          </Text>
          <Switch
            value={reminderEnabled}
            onValueChange={handleToggleReminder}
          />
        </View>
        <Button mode="contained" onPress={handleSave} loading={saving}>
          Save Preferences
        </Button>
      </View>

      <Button
        mode="outlined"
        textColor={colors.danger}
        onPress={handleSignOut}
        style={{ borderColor: colors.danger }}
      >
        Sign Out
      </Button>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 16 },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 4,
  },
});
