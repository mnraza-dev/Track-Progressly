import React, { useState } from "react";
import {
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  useColorScheme,
  View,
} from "react-native";
import {
  Button,
  IconButton,
  ProgressBar,
  SegmentedButtons,
  Text,
  TextInput,
} from "react-native-paper";
import { palette } from "@/constants/theme";
import { useInvalidateWorkspace, useWorkspace } from "@/hooks/useWorkspace";
import { deleteGoal, saveGoal } from "@/lib/supabase";
import type { Goal } from "@/types/workspace";

export default function GoalsScreen() {
  const { workspace, db, userId, isRefetching, refetch } = useWorkspace();
  const invalidate = useInvalidateWorkspace();
  const scheme = useColorScheme();
  const colors = scheme === "dark" ? palette.dark : palette.light;

  const [goalType, setGoalType] = useState<Goal["goal_type"]>("daily_minutes");
  const [targetValue, setTargetValue] = useState("30");
  const [saving, setSaving] = useState(false);

  const handleAddGoal = async () => {
    const parsed = parseInt(targetValue, 10);
    if (!Number.isFinite(parsed) || parsed < 1) {
      Alert.alert("Invalid target", "Please enter a positive number.");
      return;
    }
    setSaving(true);
    try {
      await saveGoal(db, userId, {
        id: globalThis.crypto?.randomUUID?.() ?? `${Date.now()}`,
        goalType,
        targetValue: parsed,
      });
      await invalidate();
    } catch (err) {
      Alert.alert(
        "Error",
        err instanceof Error ? err.message : "Could not save goal.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteGoal = (id: string) => {
    Alert.alert("Delete goal", "Remove this learning goal?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteGoal(db, id);
            await invalidate();
          } catch (err) {
            Alert.alert(
              "Error",
              err instanceof Error ? err.message : "Could not delete goal.",
            );
          }
        },
      },
    ]);
  };

  const formatLabel = (type: Goal["goal_type"]) => {
    if (type === "daily_minutes") return "Daily Minutes";
    if (type === "daily_videos") return "Daily Lessons";
    return "Weekly Minutes";
  };

  const getGoalProgress = (goal: Goal) => {
    const today = new Date().toISOString().slice(0, 10);
    const todayAct = workspace.activity.find((a) => a.day === today);
    if (goal.goal_type === "daily_minutes") {
      const current = Math.round((todayAct?.active_seconds ?? 0) / 60);
      return { current, ratio: Math.min(1, current / (goal.target_value || 1)) };
    }
    if (goal.goal_type === "daily_videos") {
      const current = todayAct?.videos_completed ?? 0;
      return { current, ratio: Math.min(1, current / (goal.target_value || 1)) };
    }
    const weekAgo = new Date(Date.now() - 6 * 86400000).toISOString().slice(0, 10);
    const weeklySeconds = workspace.activity
      .filter((a) => a.day >= weekAgo)
      .reduce((sum, a) => sum + a.active_seconds, 0);
    const current = Math.round(weeklySeconds / 60);
    return { current, ratio: Math.min(1, current / (goal.target_value || 1)) };
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={styles.container}
      refreshControl={
        <RefreshControl refreshing={isRefetching} onRefresh={() => void refetch()} />
      }
    >
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <Text variant="titleMedium" style={{ color: colors.text, fontWeight: "700" }}>
          New Learning Goal
        </Text>
        <SegmentedButtons
          value={goalType}
          onValueChange={(v) => setGoalType(v as Goal["goal_type"])}
          buttons={[
            { value: "daily_minutes", label: "Min/Day" },
            { value: "daily_videos", label: "Lessons" },
            { value: "weekly_minutes", label: "Min/Wk" },
          ]}
        />
        <TextInput
          label="Target"
          value={targetValue}
          onChangeText={setTargetValue}
          keyboardType="number-pad"
          mode="outlined"
        />
        <Button mode="contained" onPress={handleAddGoal} loading={saving}>
          Add Goal
        </Button>
      </View>

      <View style={{ gap: 10 }}>
        <Text variant="titleMedium" style={{ color: colors.text, fontWeight: "700" }}>
          Active Goals
        </Text>
        {workspace.goals.length === 0 ? (
          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={{ color: colors.textMuted }}>
              No goals yet. Add one above to stay consistent.
            </Text>
          </View>
        ) : (
          workspace.goals.map((goal) => {
            const prog = getGoalProgress(goal);
            return (
              <View
                key={goal.id}
                style={[
                  styles.goalRow,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <View style={{ flex: 1, gap: 6 }}>
                  <Text variant="titleSmall" style={{ color: colors.text, fontWeight: "700" }}>
                    {formatLabel(goal.goal_type)}
                  </Text>
                  <Text variant="bodySmall" style={{ color: colors.textMuted }}>
                    {prog.current} / {goal.target_value} ({Math.round(prog.ratio * 100)}%)
                  </Text>
                  <ProgressBar
                    progress={prog.ratio}
                    color={colors.primary}
                    style={{ height: 5, borderRadius: 3 }}
                  />
                </View>
                <IconButton
                  icon="delete-outline"
                  iconColor={colors.danger}
                  onPress={() => handleDeleteGoal(goal.id)}
                />
              </View>
            );
          })
        )}
      </View>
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
  goalRow: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
  },
});
