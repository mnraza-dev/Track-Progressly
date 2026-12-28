import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  useColorScheme,
  View,
} from "react-native";
import { Chip, FAB, ProgressBar, Searchbar, Text } from "react-native-paper";
import { useRouter } from "expo-router";
import { Star } from "lucide-react-native";
import { AnimatedCard } from "@/components/AnimatedCard";
import { palette } from "@/constants/theme";
import { useWorkspace } from "@/hooks/useWorkspace";
import type { Course } from "@/types/workspace";

type Filter = "all" | "in_progress" | "completed" | "favorites";

export default function CoursesScreen() {
  const { workspace, isLoading, isRefetching, refetch } = useWorkspace();
  const router = useRouter();
  const scheme = useColorScheme();
  const colors = scheme === "dark" ? palette.dark : palette.light;

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return workspace.courses.filter((c) => {
      if (c.status === "archived") return false;
      if (filter === "favorites" && !c.is_favorite) return false;
      if (filter === "in_progress" && c.status !== "in_progress") return false;
      if (filter === "completed" && c.status !== "completed") return false;
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.channel_name.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q)
      );
    });
  }, [workspace.courses, search, filter]);

  if (isLoading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const renderCourse = ({ item, index }: { item: Course; index: number }) => {
    const done = item.videos.filter((v) => v.progress.is_completed).length;
    const total = item.videos.length || 1;
    return (
      <AnimatedCard
        delay={Math.min(index * 50, 300)}
        onPress={() =>
          router.push({
            pathname: "/course/[courseId]",
            params: { courseId: item.id },
          })
        }
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.rowBetween}>
          <Text
            variant="titleMedium"
            numberOfLines={2}
            style={{ color: colors.text, fontWeight: "700", flex: 1 }}
          >
            {item.title}
          </Text>
          {item.is_favorite ? (
            <Star size={16} color={colors.primary} fill={colors.primary} />
          ) : null}
        </View>
        <Text variant="bodySmall" style={{ color: colors.textMuted }}>
          {item.channel_name || item.category} · {done}/{item.videos.length} lessons
        </Text>
        <ProgressBar
          progress={done / total}
          color={colors.primary}
          style={styles.progressBar}
        />
      </AnimatedCard>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={styles.controls}>
        <Searchbar
          placeholder="Search courses..."
          value={search}
          onChangeText={setSearch}
          style={{ backgroundColor: colors.surface }}
        />
        <View style={styles.chips}>
          {(
            [
              ["all", "All"],
              ["in_progress", "In Progress"],
              ["completed", "Completed"],
              ["favorites", "Favorites"],
            ] as const
          ).map(([key, label]) => (
            <Chip
              key={key}
              selected={filter === key}
              onPress={() => setFilter(key)}
              compact
            >
              {label}
            </Chip>
          ))}
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={renderCourse}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={() => void refetch()} />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={{ color: colors.textMuted, textAlign: "center" }}>
              No courses match your filter. Tap + to import a YouTube course.
            </Text>
          </View>
        }
      />

      <FAB
        icon="plus"
        onPress={() => router.push("/course/new")}
        style={[styles.fab, { backgroundColor: colors.primary }]}
        color="#FFFFFF"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  controls: { padding: 16, paddingBottom: 8, gap: 10 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  list: { padding: 16, paddingTop: 8, gap: 12, paddingBottom: 88 },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    gap: 8,
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 8,
  },
  progressBar: { height: 6, borderRadius: 3 },
  empty: { padding: 32, alignItems: "center" },
  fab: {
    position: "absolute",
    right: 16,
    bottom: 16,
  },
});
