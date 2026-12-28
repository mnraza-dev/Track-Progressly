import React, { useMemo, useState } from "react";
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  useColorScheme,
  View,
} from "react-native";
import { Chip, Text } from "react-native-paper";
import { useRouter } from "expo-router";
import { AnimatedCard } from "@/components/AnimatedCard";
import { palette } from "@/constants/theme";
import { useWorkspace } from "@/hooks/useWorkspace";

export default function NotesScreen() {
  const { workspace, isRefetching, refetch } = useWorkspace();
  const router = useRouter();
  const scheme = useColorScheme();
  const colors = scheme === "dark" ? palette.dark : palette.light;

  const [onlyRevision, setOnlyRevision] = useState(false);

  const notesList = useMemo(() => {
    const items: {
      id: string;
      content: string;
      timestamp_seconds: number;
      is_revision_required: boolean;
      courseId: string;
      courseTitle: string;
      lessonId: string;
      lessonTitle: string;
    }[] = [];

    for (const course of workspace.courses) {
      for (const lesson of course.videos) {
        for (const note of lesson.notes) {
          if (onlyRevision && !note.is_revision_required) continue;
          items.push({
            id: note.id,
            content: note.content,
            timestamp_seconds: note.timestamp_seconds,
            is_revision_required: note.is_revision_required,
            courseId: course.id,
            courseTitle: course.title,
            lessonId: lesson.id,
            lessonTitle: lesson.title,
          });
        }
      }
    }
    return items;
  }, [workspace.courses, onlyRevision]);

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={styles.filterBar}>
        <Chip
          selected={!onlyRevision}
          onPress={() => setOnlyRevision(false)}
          compact
        >
          All Notes
        </Chip>
        <Chip
          selected={onlyRevision}
          onPress={() => setOnlyRevision(true)}
          compact
        >
          Needs Revision
        </Chip>
      </View>

      <FlatList
        data={notesList}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={() => void refetch()} />
        }
        renderItem={({ item, index }) => (
          <AnimatedCard
            delay={Math.min(index * 50, 300)}
            onPress={() =>
              router.push({
                pathname: "/course/[courseId]",
                params: { courseId: item.courseId, lessonId: item.lessonId },
              })
            }
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={styles.rowBetween}>
              <Text
                variant="labelSmall"
                style={{ color: colors.primary, fontWeight: "700" }}
              >
                {formatTime(item.timestamp_seconds)} · {item.courseTitle}
              </Text>
              {item.is_revision_required ? (
                <Text
                  variant="labelSmall"
                  style={{ color: colors.danger, fontWeight: "700" }}
                >
                  REVISION
                </Text>
              ) : null}
            </View>
            <Text
              variant="titleSmall"
              numberOfLines={1}
              style={{ color: colors.text, fontWeight: "700" }}
            >
              {item.lessonTitle}
            </Text>
            <Text variant="bodyMedium" style={{ color: colors.text }}>
              {item.content}
            </Text>
          </AnimatedCard>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={{ color: colors.textMuted, textAlign: "center" }}>
              No notes yet. Open a lesson to take timestamped notes.
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  filterBar: {
    flexDirection: "row",
    gap: 8,
    padding: 16,
    paddingBottom: 8,
  },
  list: { padding: 16, paddingTop: 8, gap: 12 },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    gap: 6,
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  empty: { padding: 32, alignItems: "center" },
});
