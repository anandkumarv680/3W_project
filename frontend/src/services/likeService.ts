import { api, toApiError } from "./api";

export interface LikeResult {
  likeCount: number;
  likedByMe: boolean;
}

export async function toggleLike(postId: string): Promise<LikeResult> {
  try {
    const response = await api.post<{ data: LikeResult }>(
      `/posts/${postId}/like`,
    );
    return response.data.data;
  } catch (error) {
    throw toApiError(error, "Could not update your like.");
  }
}
