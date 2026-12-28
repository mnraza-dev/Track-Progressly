import type {
  Course,
  Goal,
  ImportPreview,
  LessonStatus,
  Profile,
  Workspace,
} from "@/types/workspace";

const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL ?? "https://trackprogressly.vercel.app";

export type TokenProvider = () => Promise<string | null>;

export type ApiClient = {
  getToken: TokenProvider;
};

export function createClerkSupabaseClient(
  getToken: TokenProvider,
): ApiClient {
  return { getToken };
}

async function apiRequest<T>(
  client: ApiClient,
  method: "GET" | "POST",
  body?: Record<string, unknown>,
): Promise<T> {
  const token = await client.getToken();
  if (!token) {
    throw new Error("Please sign in to access your workspace.");
  }

  const response = await fetch(`${API_BASE_URL}/api/workspace`, {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(
      (data as { error?: string })?.error ||
        `Workspace request failed (${response.status}).`,
    );
  }
  return data as T;
}

export async function fetchWorkspaceSnapshot(
  client: ApiClient,
): Promise<Workspace> {
  return apiRequest<Workspace>(client, "GET");
}

export async function updateLessonProgress(
  client: ApiClient,
  _userId: string,
  params: {
    videoId: string;
    status?: LessonStatus;
    position?: number;
    activeSeconds?: number;
  },
) {
  await apiRequest(client, "POST", {
    op: "progress",
    video_id: params.videoId,
    ...(params.status ? { status: params.status } : {}),
    ...(typeof params.position === "number"
      ? { position: Math.max(0, Math.floor(params.position)) }
      : {}),
    active_seconds: Math.min(60, Math.max(0, Math.floor(params.activeSeconds ?? 0))),
  });
}

export async function saveNote(
  client: ApiClient,
  _userId: string,
  params: {
    id: string;
    videoId: string;
    content: string;
    timestampSeconds: number;
    isRevisionRequired: boolean;
  },
) {
  await apiRequest(client, "POST", {
    op: "save_note",
    id: params.id,
    video_id: params.videoId,
    content: params.content,
    timestamp_seconds: Math.max(0, Math.floor(params.timestampSeconds)),
    is_revision_required: params.isRevisionRequired,
  });
}

export async function deleteNote(client: ApiClient, id: string) {
  await apiRequest(client, "POST", { op: "delete_note", id });
}

export async function savePracticeTask(
  client: ApiClient,
  _userId: string,
  params: {
    id: string;
    videoId: string;
    title: string;
    isCompleted: boolean;
  },
) {
  await apiRequest(client, "POST", {
    op: "task",
    id: params.id,
    video_id: params.videoId,
    title: params.title,
    is_completed: params.isCompleted,
  });
}

export async function deletePracticeTask(client: ApiClient, id: string) {
  await apiRequest(client, "POST", { op: "delete_task", id });
}

export async function saveBookmark(
  client: ApiClient,
  _userId: string,
  params: {
    id: string;
    videoId: string;
    timestampSeconds: number;
    label: string;
  },
) {
  await apiRequest(client, "POST", {
    op: "bookmark",
    id: params.id,
    video_id: params.videoId,
    timestamp_seconds: Math.max(0, Math.floor(params.timestampSeconds)),
    label: params.label,
  });
}

export async function deleteBookmark(client: ApiClient, id: string) {
  await apiRequest(client, "POST", { op: "delete_bookmark", id });
}

export async function saveGoal(
  client: ApiClient,
  _userId: string,
  params: {
    id: string;
    goalType: Goal["goal_type"];
    targetValue: number;
  },
) {
  await apiRequest(client, "POST", {
    op: "goal",
    id: params.id,
    goal_type: params.goalType,
    target_value: params.targetValue,
  });
}

export async function deleteGoal(client: ApiClient, id: string) {
  await apiRequest(client, "POST", { op: "delete_goal", id });
}

export async function updateProfile(
  client: ApiClient,
  _userId: string,
  profile: Profile,
) {
  await apiRequest(client, "POST", {
    op: "profile",
    display_name: profile.display_name,
    timezone: profile.timezone,
    daily_minutes: profile.daily_minutes,
    auto_complete: profile.auto_complete,
    weekend_rest: Boolean(profile.weekend_rest),
  });
}

export async function updateCourse(
  client: ApiClient,
  id: string,
  patch: Partial<
    Pick<
      Course,
      | "title"
      | "description"
      | "category"
      | "status"
      | "is_favorite"
      | "target_completion_date"
    >
  >,
) {
  await apiRequest(client, "POST", {
    op: "update_course",
    id,
    patch,
  });
}

export async function deleteCourse(client: ApiClient, id: string) {
  await apiRequest(client, "POST", { op: "delete_course", id });
}

export async function createCourseFromPreview(
  client: ApiClient,
  _userId: string,
  preview: ImportPreview & { category: string },
) {
  const result = await apiRequest<{ course?: { id: string } }>(client, "POST", {
    op: "create_course",
    course: {
      title: preview.title,
      description: preview.description,
      category: preview.category || "Development",
      channel_name: preview.channel_name,
      thumbnail_url: preview.thumbnail_url,
      youtube_playlist_id: preview.youtube_playlist_id,
      target_completion_date: null,
      videos: preview.videos,
    },
  });
  return result.course?.id ?? "";
}
