import React, { useMemo, useRef, useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";
import {
  Button,
  Checkbox,
  IconButton,
  SegmentedButtons,
  Text,
  TextInput,
} from "react-native-paper";
import { useLocalSearchParams } from "expo-router";
import YoutubePlayer, { type YoutubeIframeRef } from "react-native-youtube-iframe";
import { CheckCircle2, Circle } from "lucide-react-native";
import { palette } from "@/constants/theme";
import { useInvalidateWorkspace, useWorkspace } from "@/hooks/useWorkspace";
import {
  deleteNote,
  deletePracticeTask,
  saveNote,
  savePracticeTask,
  updateLessonProgress,
} from "@/lib/supabase";

type TabKey = "lessons" | "notes" | "tasks";

export default function CourseDetailScreen() {
  const { courseId, lessonId } = useLocalSearchParams<{
    courseId: string;
    lessonId?: string;
  }>();
  const { workspace, db, userId } = useWorkspace();
  const invalidate = useInvalidateWorkspace();
  const scheme = useColorScheme();
  const colors = scheme === "dark" ? palette.dark : palette.light;
  const playerRef = useRef<YoutubeIframeRef>(null);

  const course = useMemo(
    () => workspace.courses.find((c) => c.id === courseId),
    [workspace.courses, courseId],
  );

  const [selectedLessonId, setSelectedLessonId] = useState<string | undefined>(
    lessonId,
  );
  const [tab, setTab] = useState<TabKey>("lessons");
  const [noteText, setNoteText] = useState("");
  const [taskText, setTaskText] = useState("");
  const [busy, setBusy] = useState(false);

  const activeLesson = useMemo(() => {
    if (!course || course.videos.length === 0) return null;
    if (selectedLessonId) {
      const found = course.videos.find((v) => v.id === selectedLessonId);
      if (found) return found;
    }
    return (
      course.videos.find((v) => !v.progress.is_completed) ?? course.videos[0]
    );
  }, [course, selectedLessonId]);

  if (!course || !activeLesson) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.textMuted }}>Course not found.</Text>
      </View>
    );
  }

  const toggleLessonComplete = async () => {
    setBusy(true);
    try {
      const nextStatus = activeLesson.progress.is_completed
        ? "in_progress"
        : "completed";
      await updateLessonProgress(db, userId, {
        videoId: activeLesson.id,
        status: nextStatus,
        activeSeconds: 30,
      });
      await invalidate();
    } catch (err) {
      Alert.alert(
        "Error",
        err instanceof Error ? err.message : "Could not update progress.",
      );
    } finally {
      setBusy(false);
    }
  };

  const handleAddNote = async () => {
    if (!noteText.trim()) return;
    setBusy(true);
    try {
      const currentSec =
        (await playerRef.current?.getCurrentTime().catch(() => 0)) ?? 0;
      await saveNote(db, userId, {
        id: globalThis.crypto?.randomUUID?.() ?? `${Date.now()}`,
        videoId: activeLesson.id,
        content: noteText.trim(),
        timestampSeconds: Math.floor(currentSec),
        isRevisionRequired: false,
      });
      setNoteText("");
      await invalidate();
    } catch (err) {
      Alert.alert(
        "Error",
        err instanceof Error ? err.message : "Could not save note.",
      );
    } finally {
      setBusy(false);
    }
  };

  const handleAddTask = async () => {
    if (!taskText.trim()) return;
    setBusy(true);
    try {
      await savePracticeTask(db, userId, {
        id: globalThis.crypto?.randomUUID?.() ?? `${Date.now()}`,
        videoId: activeLesson.id,
        title: taskText.trim(),
        isCompleted: false,
      });
      setTaskText("");
      await invalidate();
    } catch (err) {
      Alert.alert(
        "Error",
        err instanceof Error ? err.message : "Could not save task.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={styles.playerWrap}>
        <YoutubePlayer
          ref={playerRef}
          height={215}
          videoId={activeLesson.youtube_video_id}
        />
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.container}
      >

      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <Text variant="titleMedium" style={{ color: colors.text, fontWeight: "700" }}>
          {activeLesson.title}
        </Text>
        <Text variant="bodySmall" style={{ color: colors.textMuted }}>
          {course.title}
        </Text>
        <Button
          mode={activeLesson.progress.is_completed ? "outlined" : "contained"}
          onPress={toggleLessonComplete}
          loading={busy}
        >
          {activeLesson.progress.is_completed
            ? "Completed (Tap to Undo)"
            : "Mark Lesson Complete"}
        </Button>
      </View>

      <SegmentedButtons
        value={tab}
        onValueChange={(v) => setTab(v as TabKey)}
        buttons={[
          { value: "lessons", label: `Lessons (${course.videos.length})` },
          { value: "notes", label: `Notes (${activeLesson.notes.length})` },
          { value: "tasks", label: `Tasks (${activeLesson.tasks.length})` },
        ]}
      />

      {tab === "lessons" ? (
        <View style={{ gap: 8 }}>
          {course.videos.map((v, idx) => {
            const isCurrent = v.id === activeLesson.id;
            return (
              <TouchableOpacity
                key={v.id}
                onPress={() => setSelectedLessonId(v.id)}
                style={[
                  styles.lessonRow,
                  {
                    backgroundColor: colors.surface,
                    borderColor: isCurrent ? colors.primary : colors.border,
                  },
                ]}
              >
                {v.progress.is_completed ? (
                  <CheckCircle2 size={18} color={colors.success} />
                ) : (
                  <Circle size={18} color={colors.textMuted} />
                )}
                <Text
                  numberOfLines={2}
                  style={{
                    flex: 1,
                    color: colors.text,
                    fontWeight: isCurrent ? "700" : "400",
                  }}
                >
                  {idx + 1}. {v.title}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      ) : null}

      {tab === "notes" ? (
        <View style={{ gap: 10 }}>
          <TextInput
            label="Add a timestamped note"
            value={noteText}
            onChangeText={setNoteText}
            mode="outlined"
            multiline
          />
          <Button mode="contained" onPress={handleAddNote} loading={busy}>
            Save Note
          </Button>
          {activeLesson.notes.map((n) => (
            <View
              key={n.id}
              style={[
                styles.lessonRow,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Text style={{ flex: 1, color: colors.text }}>{n.content}</Text>
              <IconButton
                icon="delete-outline"
                iconColor={colors.danger}
                onPress={async () => {
                  await deleteNote(db, n.id);
                  await invalidate();
                }}
              />
            </View>
          ))}
        </View>
      ) : null}

      {tab === "tasks" ? (
        <View style={{ gap: 10 }}>
          <TextInput
            label="New practice task"
            value={taskText}
            onChangeText={setTaskText}
            mode="outlined"
          />
          <Button mode="contained" onPress={handleAddTask} loading={busy}>
            Add Practice Task
          </Button>
          {activeLesson.tasks.map((t) => (
            <View
              key={t.id}
              style={[
                styles.lessonRow,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Checkbox
                status={t.is_completed ? "checked" : "unchecked"}
                onPress={async () => {
                  await savePracticeTask(db, userId, {
                    id: t.id,
                    videoId: activeLesson.id,
                    title: t.title,
                    isCompleted: !t.is_completed,
                  });
                  await invalidate();
                }}
              />
              <Text
                style={{
                  flex: 1,
                  color: colors.text,
                  textDecorationLine: t.is_completed ? "line-through" : "none",
                }}
              >
                {t.title}
              </Text>
              <IconButton
                icon="delete-outline"
                iconColor={colors.danger}
                onPress={async () => {
                  await deletePracticeTask(db, t.id);
                  await invalidate();
                }}
              />
            </View>
          ))}
        </View>
      ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  container: { padding: 16, gap: 14, paddingBottom: 32 },
  playerWrap: {
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: "#000",
  },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    gap: 10,
  },
  lessonRow: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
});
