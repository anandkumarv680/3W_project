import { api, toApiError } from "./api";
import type { Comment } from "../types";

export async function fetchComments(postId: string): Promise<Comment[]> {
  try {
    const response = await api.get<{ data: Comment[] }>(
      `/posts/${postId}/comments`,
    );
    return response.data.data;
  } catch (error) {
    throw toApiError(error, "Could not load comments.");
  }
}

export async function addComment(
  postId: string,
  text: string,
): Promise<Comment> {
  try {
    const response = await api.post<{ data: Comment }>(
      `/posts/${postId}/comments`,
      { text },
    );
    return response.data.data;
  } catch (error) {
    throw toApiError(error, "Could not add your comment.");
  }
}
