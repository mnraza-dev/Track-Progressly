import React from "react";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";
import { Button, ProgressBar, Text } from "react-native-paper";
import { useRouter } from "expo-router";
import { Flame, Play, Plus, Trophy } from "lucide-react-native";
import { palette } from "@/constants/theme";
import { getContinueLesson, useWorkspace } from "@/hooks/useWorkspace";

export default function DashboardScreen() {
  const { workspace, isLoading, isRefetching, error, refetch } = useWorkspace();
  const router = useRouter();
  const scheme = useColorScheme();
  const colors = scheme === "dark" ? palette.dark : palette.light;

  if (isLoading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.danger, marginBottom: 12, textAlign: "center" }}>
          {error instanceof Error ? error.message : "Failed to load workspace."}
        </Text>
        <Button mode="contained" onPress={() => refetch()}>
          Retry
        </Button>
      </View>
    );
  }

  const courses = workspace.courses;
  const activeCourses = courses.filter((c) => c.status !== "archived");
  const totalLessons = activeCourses.reduce((acc, c) => acc + c.videos.length, 0);
  const completedLessons = activeCourses.reduce(
    (acc, c) => acc + c.videos.filter((v) => v.progress.is_completed).length,
    0,
  );
  const continueTarget = getContinueLesson(courses);

  const today = new Date().toISOString().slice(0, 10);
  const todayActivity = workspace.activity.find((a) => a.day === today);
  const todayMinutes = Math.round((todayActivity?.active_seconds ?? 0) / 60);
  const dailyTarget = workspace.profile.daily_minutes || 30;
  const dailyProgress = Math.min(1, todayMinutes / dailyTarget);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={styles.container}
      refreshControl={
        <RefreshControl refreshing={isRefetching} onRefresh={() => void refetch()} />
      }
    >
      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <Text variant="headlineSmall" style={{ color: colors.text, fontWeight: "800" }}>
            {workspace.profile.display_name
              ? `Hi, ${workspace.profile.display_name}`
              : "Your Studio"}
          </Text>
          <Text variant="bodySmall" style={{ color: colors.textMuted }}>
            {completedLessons} of {totalLessons} lessons completed
          </Text>
        </View>
        <Button
          mode="contained-tonal"
          icon={() => <Plus size={16} color={colors.primary} />}
          onPress={() => router.push("/course/new")}
        >
          Import
        </Button>
      </View>

      <View style={styles.statsRow}>
        <View
          style={[
            styles.statCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Flame size={20} color={colors.primary} />
          <Text variant="titleLarge" style={{ color: colors.text, fontWeight: "700" }}>
            {workspace.rewards?.streak_days ?? 0}d
          </Text>
          <Text variant="labelSmall" style={{ color: colors.textMuted }}>
            Streak
          </Text>
        </View>

        <View
          style={[
            styles.statCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Trophy size={20} color={colors.success} />
          <Text variant="titleLarge" style={{ color: colors.text, fontWeight: "700" }}>
            {workspace.rewards?.xp ?? 0}
          </Text>
          <Text variant="labelSmall" style={{ color: colors.textMuted }}>
            XP
          </Text>
        </View>
      </View>

      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.rowBetween}>
          <Text variant="titleMedium" style={{ color: colors.text, fontWeight: "700" }}>
            Today&apos;s Focus
          </Text>
          <Text variant="labelMedium" style={{ color: colors.primary }}>
            {todayMinutes} / {dailyTarget} min
          </Text>
        </View>
        <ProgressBar
          progress={dailyProgress}
          color={colors.primary}
          style={styles.progressBar}
        />
      </View>

      {continueTarget ? (
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() =>
            router.push({
              pathname: "/course/[courseId]",
              params: {
                courseId: continueTarget.course.id,
                lessonId: continueTarget.lesson.id,
              },
            })
          }
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.rowBetween}>
            <Text variant="labelSmall" style={{ color: colors.primary, fontWeight: "700" }}>
              CONTINUE WATCHING
            </Text>
            <Play size={16} color={colors.primary} />
          </View>
          <Text
            variant="titleMedium"
            numberOfLines={2}
            style={{ color: colors.text, fontWeight: "700" }}
          >
            {continueTarget.lesson.title}
          </Text>
          <Text variant="bodySmall" numberOfLines={1} style={{ color: colors.textMuted }}>
            {continueTarget.course.title}
          </Text>
        </TouchableOpacity>
      ) : (
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text variant="titleMedium" style={{ color: colors.text, fontWeight: "700" }}>
            No courses yet
          </Text>
          <Text variant="bodySmall" style={{ color: colors.textMuted }}>
            Import a YouTube playlist or video to start tracking your progress.
          </Text>
          <Button
            mode="contained"
            onPress={() => router.push("/course/new")}
            style={{ marginTop: 6 }}
          >
            Import your first course
          </Button>
        </View>
      )}

      {activeCourses.length > 0 ? (
        <View style={{ gap: 10 }}>
          <Text variant="titleMedium" style={{ color: colors.text, fontWeight: "700" }}>
            Recent Courses
          </Text>
          {activeCourses.slice(0, 4).map((course) => {
            const done = course.videos.filter((v) => v.progress.is_completed).length;
            const total = course.videos.length || 1;
            return (
              <TouchableOpacity
                key={course.id}
                activeOpacity={0.8}
                onPress={() =>
                  router.push({
                    pathname: "/course/[courseId]",
                    params: { courseId: course.id },
                  })
                }
                style={[
                  styles.card,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <Text
                  variant="titleSmall"
                  numberOfLines={1}
                  style={{ color: colors.text, fontWeight: "700" }}
                >
                  {course.title}
                </Text>
                <Text variant="bodySmall" style={{ color: colors.textMuted }}>
                  {done} / {course.videos.length} lessons · {course.category}
                </Text>
                <ProgressBar
                  progress={done / total}
                  color={colors.success}
                  style={styles.progressBar}
                />
              </TouchableOpacity>
            );
          })}
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  container: {
    padding: 16,
    gap: 14,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  statsRow: {
    flexDirection: "row",
    gap: 12,
  },
  statCard: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 4,
  },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    gap: 8,
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  progressBar: {
    height: 6,
    borderRadius: 3,
  },
});
