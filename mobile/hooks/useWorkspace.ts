import { useMemo } from "react";
import { useAuth } from "@clerk/expo";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createClerkSupabaseClient,
  fetchWorkspaceSnapshot,
} from "@/lib/supabase";
import { emptyWorkspace, type Course, type Lesson, type Workspace } from "@/types/workspace";

export const WORKSPACE_QUERY_KEY = ["workspace"] as const;

export function useSupabase() {
  const { getToken } = useAuth();
  return useMemo(
    () => createClerkSupabaseClient(() => getToken()),
    [getToken],
  );
}

export function useWorkspace() {
  const { isLoaded, isSignedIn, userId, getToken } = useAuth();
  const db = useMemo(
    () => createClerkSupabaseClient(() => getToken()),
    [getToken],
  );

  const query = useQuery<Workspace>({
    queryKey: [...WORKSPACE_QUERY_KEY, userId],
    queryFn: () => fetchWorkspaceSnapshot(db),
    enabled: Boolean(isLoaded && isSignedIn && userId),
  });

  return {
    ...query,
    workspace: query.data ?? emptyWorkspace,
    db,
    userId: userId ?? "",
  };
}

export function useInvalidateWorkspace() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: WORKSPACE_QUERY_KEY });
}

export function getContinueLesson(courses: Course[]): {
  course: Course;
  lesson: Lesson;
} | null {
  let latest: { course: Course; lesson: Lesson; watchedAt: number } | null =
    null;

  for (const course of courses) {
    if (course.status === "archived") continue;
    for (const lesson of course.videos) {
      if (lesson.progress.last_watched_at) {
        const ts = new Date(lesson.progress.last_watched_at).getTime();
        if (!latest || ts > latest.watchedAt) {
          latest = { course, lesson, watchedAt: ts };
        }
      }
    }
  }

  if (latest) return { course: latest.course, lesson: latest.lesson };

  const firstCourse = courses.find(
    (c) => c.status !== "archived" && c.videos.length > 0,
  );
  if (!firstCourse) return null;
  const nextLesson =
    firstCourse.videos.find((v) => !v.progress.is_completed) ??
    firstCourse.videos[0];
  return nextLesson ? { course: firstCourse, lesson: nextLesson } : null;
}
