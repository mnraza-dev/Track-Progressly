import type { ImportPreview } from "@/types/workspace";

const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL ?? "https://trackprogressly.vercel.app";

export async function fetchYouTubePreview(
  url: string,
  getToken: () => Promise<string | null>,
): Promise<ImportPreview> {
  const token = await getToken();
  const response = await fetch(`${API_BASE_URL}/api/youtube`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ input: url }),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(
      data?.error || "Could not fetch YouTube playlist or video metadata.",
    );
  }
  return data as ImportPreview;
}
