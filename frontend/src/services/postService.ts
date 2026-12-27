import { api, toApiError } from "./api";
import type { CreatePostPayload, Post } from "../types";

interface FeedResponse {
  data: { posts: Post[]; pagination: { hasMore: boolean } };
}

export async function fetchFeed(page = 1): Promise<{ posts: Post[]; hasMore: boolean }> {
  try {
    const response = await api.get<FeedResponse>("/posts", {
      params: { page, limit: 10 },
    });
    const { posts, pagination } = response.data.data;
    return { posts, hasMore: pagination.hasMore };
  } catch (error) {
    throw toApiError(error, "Could not load the feed. Please try again.");
  }
}

export async function fetchMyPosts(): Promise<Post[]> {
  try {
    const response = await api.get<FeedResponse>("/posts", {
      params: { mine: true, limit: 50 },
    });
    return response.data.data.posts;
  } catch (error) {
    throw toApiError(error, "Could not load your posts.");
  }
}

export async function createPost(payload: CreatePostPayload): Promise<Post> {
  try {
    const form = new FormData();
    if (payload.text) form.append("text", payload.text);
    if (payload.imageFile) form.append("image", payload.imageFile);

    const response = await api.post<{ data: Post }>("/posts", form, {
      headers: { "Content-Type": "multipart/form-data" },
      timeout: 60000,
    });
    return response.data.data;
  } catch (error) {
    throw toApiError(error, "Could not publish your post. Please try again.");
  }
}
