import React, { useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  useColorScheme,
  View,
} from "react-native";
import { Button, Text, TextInput } from "react-native-paper";
import { useRouter } from "expo-router";
import { useAuth } from "@clerk/expo";
import { palette } from "@/constants/theme";
import { useInvalidateWorkspace, useWorkspace } from "@/hooks/useWorkspace";
import { createCourseFromPreview } from "@/lib/supabase";
import { fetchYouTubePreview } from "@/lib/youtube";
import type { ImportPreview } from "@/types/workspace";

export default function NewCourseScreen() {
  const { getToken } = useAuth();
  const { db, userId } = useWorkspace();
  const invalidate = useInvalidateWorkspace();
  const router = useRouter();
  const scheme = useColorScheme();
  const colors = scheme === "dark" ? palette.dark : palette.light;

  const [url, setUrl] = useState("");
  const [category, setCategory] = useState("Development");
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleFetch = async () => {
    if (!url.trim()) {
      Alert.alert("URL required", "Paste a YouTube video or playlist URL.");
      return;
    }
    setLoadingPreview(true);
    try {
      const data = await fetchYouTubePreview(url.trim(), () => getToken());
      setPreview(data);
    } catch (err) {
      Alert.alert(
        "Import failed",
        err instanceof Error ? err.message : "Could not fetch YouTube metadata.",
      );
    } finally {
      setLoadingPreview(false);
    }
  };

  const handleCreate = async () => {
    if (!preview) return;
    setSaving(true);
    try {
      const courseId = await createCourseFromPreview(db, userId, {
        ...preview,
        category: category.trim() || "Development",
      });
      await invalidate();
      if (courseId) {
        router.replace({
          pathname: "/course/[courseId]",
          params: { courseId },
        });
      } else {
        router.replace("/(tabs)/courses");
      }
    } catch (err) {
      Alert.alert(
        "Save failed",
        err instanceof Error ? err.message : "Could not create course.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <Text variant="titleMedium" style={{ color: colors.text, fontWeight: "700" }}>
          Import from YouTube
        </Text>
        <TextInput
          label="YouTube Video or Playlist URL"
          value={url}
          onChangeText={setUrl}
          autoCapitalize="none"
          keyboardType="url"
          mode="outlined"
          placeholder="https://www.youtube.com/playlist?list=..."
        />
        <Button
          mode="contained"
          onPress={handleFetch}
          loading={loadingPreview}
          disabled={loadingPreview}
        >
          Fetch Course Preview
        </Button>
      </View>

      {preview ? (
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text variant="titleMedium" style={{ color: colors.text, fontWeight: "700" }}>
            {preview.title}
          </Text>
          <Text variant="bodySmall" style={{ color: colors.textMuted }}>
            {preview.channel_name} · {preview.videos.length} lesson
            {preview.videos.length === 1 ? "" : "s"}
          </Text>
          <TextInput
            label="Category"
            value={category}
            onChangeText={setCategory}
            mode="outlined"
          />
          <Button
            mode="contained"
            onPress={handleCreate}
            loading={saving}
            disabled={saving}
          >
            Add to Library
          </Button>
        </View>
      ) : null}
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
});
