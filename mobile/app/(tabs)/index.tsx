import React from "react";
import {
  ActivityIndicator,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  useColorScheme,
  View,
} from "react-native";
import { Button, ProgressBar, Text } from "react-native-paper";
import { useRouter } from "expo-router";
import Svg, { Circle } from "react-native-svg";
import { BookOpen, CheckCircle2, Flame, Play, Plus, Trophy } from "lucide-react-native";
import { AnimatedCard } from "@/components/AnimatedCard";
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

  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(Date.now() - (6 - i) * 86400000);
    const key = d.toISOString().slice(0, 10);
    const act = workspace.activity.find((a) => a.day === key);
    return {
      label: d.toLocaleDateString("en", { weekday: "short" }).slice(0, 2),
      minutes: Math.round((act?.active_seconds ?? 0) / 60),
    };
  });
  const maxMinutes = Math.max(dailyTarget, ...last7Days.map((d) => d.minutes), 1);
  const weeklyMinutes = last7Days.reduce((s, d) => s + d.minutes, 0);
  const weekAgo = new Date(Date.now() - 6 * 86400000).toISOString().slice(0, 10);
  const weeklyLessons = workspace.activity
    .filter((a) => a.day >= weekAgo)
    .reduce((s, a) => s + a.videos_completed, 0);
  const weeklyTasks = workspace.activity
    .filter((a) => a.day >= weekAgo)
    .reduce((s, a) => s + a.practice_completed, 0);
  const badges = workspace.rewards?.badges ?? [];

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
        <AnimatedCard
          delay={60}
          style={[
            styles.statCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={[styles.iconBadge, { backgroundColor: colors.primarySoft }]}>
            <Flame size={18} color={colors.primary} />
          </View>
          <Text variant="titleLarge" style={{ color: colors.text, fontWeight: "800" }}>
            {workspace.rewards?.streak_days ?? 0}d
          </Text>
          <Text variant="labelSmall" style={{ color: colors.textMuted }}>
            Streak
          </Text>
        </AnimatedCard>

        <AnimatedCard
          delay={100}
          style={[
            styles.statCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={[styles.iconBadge, { backgroundColor: colors.successSoft }]}>
            <Trophy size={18} color={colors.success} />
          </View>
          <Text variant="titleLarge" style={{ color: colors.text, fontWeight: "800" }}>
            {workspace.rewards?.xp ?? 0}
          </Text>
          <Text variant="labelSmall" style={{ color: colors.textMuted }}>
            XP Earned
          </Text>
        </AnimatedCard>

        <AnimatedCard
          delay={140}
          style={[
            styles.statCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={[styles.iconBadge, { backgroundColor: colors.infoSoft }]}>
            <BookOpen size={18} color={colors.info} />
          </View>
          <Text variant="titleLarge" style={{ color: colors.text, fontWeight: "800" }}>
            {activeCourses.length}
          </Text>
          <Text variant="labelSmall" style={{ color: colors.textMuted }}>
            Courses
          </Text>
        </AnimatedCard>
      </View>

      <AnimatedCard
        delay={180}
        style={[
          styles.card,
          styles.focusCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={{ flex: 1, gap: 6 }}>
          <Text variant="labelSmall" style={{ color: colors.primary, fontWeight: "700" }}>
            TODAY&apos;S FOCUS
          </Text>
          <Text variant="titleLarge" style={{ color: colors.text, fontWeight: "800" }}>
            {todayMinutes} / {dailyTarget} min
          </Text>
          <Text variant="bodySmall" style={{ color: colors.textMuted }}>
            {completedLessons} of {totalLessons} lessons completed overall
          </Text>
        </View>
        <View style={styles.ringWrap}>
          <Svg width={64} height={64} viewBox="0 0 64 64">
            <Circle
              cx={32}
              cy={32}
              r={26}
              stroke={colors.border}
              strokeWidth={6}
              fill="none"
            />
            <Circle
              cx={32}
              cy={32}
              r={26}
              stroke={colors.primary}
              strokeWidth={6}
              fill="none"
              strokeDasharray={`${2 * Math.PI * 26}`}
              strokeDashoffset={`${2 * Math.PI * 26 * (1 - dailyProgress)}`}
              strokeLinecap="round"
              rotation="-90"
              origin="32, 32"
            />
          </Svg>
          <Text style={[styles.ringLabel, { color: colors.text }]}>
            {Math.round(dailyProgress * 100)}%
          </Text>
        </View>
      </AnimatedCard>

      <AnimatedCard
        delay={210}
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.rowBetween}>
          <Text variant="titleMedium" style={{ color: colors.text, fontWeight: "700" }}>
            Weekly Activity
          </Text>
          <Text variant="labelMedium" style={{ color: colors.textMuted }}>
            {weeklyMinutes} min total
          </Text>
        </View>
        <View style={styles.chartRow}>
          {last7Days.map((day, idx) => {
            const barHeight = Math.max(6, Math.round((day.minutes / maxMinutes) * 64));
            return (
              <View key={idx} style={styles.chartCol}>
                <View style={styles.chartBarTrack}>
                  <View
                    style={[
                      styles.chartBar,
                      {
                        height: barHeight,
                        backgroundColor:
                          day.minutes > 0 ? colors.primary : colors.border,
                      },
                    ]}
                  />
                </View>
                <Text variant="labelSmall" style={{ color: colors.textMuted }}>
                  {day.label}
                </Text>
              </View>
            );
          })}
        </View>
      </AnimatedCard>

      <AnimatedCard
        delay={225}
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.rowBetween}>
          <Text variant="titleMedium" style={{ color: colors.text, fontWeight: "700" }}>
            Streak History &amp; Momentum
          </Text>
          <Text variant="labelSmall" style={{ color: colors.primary, fontWeight: "700" }}>
            Best: {workspace.rewards?.longest_streak ?? workspace.rewards?.streak_days ?? 0}d
          </Text>
        </View>
        <View style={styles.streakRow}>
          {last7Days.map((day, idx) => (
            <View key={idx} style={styles.streakCol}>
              <View
                style={[
                  styles.streakDot,
                  {
                    backgroundColor:
                      day.minutes > 0 ? colors.success : colors.surfaceElevated,
                    borderColor: day.minutes > 0 ? colors.success : colors.border,
                  },
                ]}
              >
                {day.minutes > 0 ? (
                  <CheckCircle2 size={14} color="#FFFFFF" />
                ) : null}
              </View>
              <Text variant="labelSmall" style={{ color: colors.textMuted }}>
                {day.label}
              </Text>
            </View>
          ))}
        </View>
        <View style={styles.momentumRow}>
          <Text variant="bodySmall" style={{ color: colors.textMuted }}>
            This week: <Text style={{ color: colors.text, fontWeight: "700" }}>{weeklyLessons}</Text> lessons ·{" "}
            <Text style={{ color: colors.text, fontWeight: "700" }}>{weeklyTasks}</Text> tasks
          </Text>
          <Text variant="labelSmall" style={{ color: colors.primary, fontWeight: "700" }}>
            Lvl {workspace.rewards?.level ?? 1}
          </Text>
        </View>
      </AnimatedCard>

      <AnimatedCard
        delay={235}
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.rowBetween}>
          <Text variant="titleMedium" style={{ color: colors.text, fontWeight: "700" }}>
            Achievements &amp; Badges
          </Text>
          <Text variant="labelSmall" style={{ color: colors.textMuted }}>
            {badges.length} unlocked
          </Text>
        </View>
        {badges.length === 0 ? (
          <Text variant="bodySmall" style={{ color: colors.textMuted }}>
            Complete lessons and keep your streak alive to unlock badges.
          </Text>
        ) : (
          <View style={styles.badgeWrap}>
            {badges.map((badge) => (
              <View
                key={badge}
                style={[
                  styles.badgePill,
                  { backgroundColor: colors.primarySoft, borderColor: colors.border },
                ]}
              >
                <Trophy size={12} color={colors.primary} />
                <Text style={{ color: colors.primary, fontSize: 12, fontWeight: "700" }}>
                  {badge}
                </Text>
              </View>
            ))}
          </View>
        )}
      </AnimatedCard>

      {continueTarget ? (
        <AnimatedCard
          delay={240}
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
        </AnimatedCard>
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
          {activeCourses.slice(0, 4).map((course, idx) => {
            const done = course.videos.filter((v) => v.progress.is_completed).length;
            const total = course.videos.length || 1;
            return (
              <AnimatedCard
                key={course.id}
                delay={280 + idx * 60}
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
              </AnimatedCard>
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
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    gap: 6,
  },
  iconBadge: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 8,
  },
  focusCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  ringWrap: {
    width: 64,
    height: 64,
    alignItems: "center",
    justifyContent: "center",
  },
  ringLabel: {
    position: "absolute",
    fontSize: 12,
    fontWeight: "800",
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
  chartRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    paddingTop: 8,
  },
  chartCol: {
    flex: 1,
    alignItems: "center",
    gap: 6,
  },
  chartBarTrack: {
    height: 68,
    justifyContent: "flex-end",
  },
  chartBar: {
    width: 14,
    borderRadius: 7,
  },
  streakRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 4,
  },
  streakCol: {
    alignItems: "center",
    gap: 4,
  },
  streakDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  momentumRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 4,
  },
  badgeWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  badgePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
  },
});
