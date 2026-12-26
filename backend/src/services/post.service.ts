import { boolean } from "zod";
import Post from "../models/post.model.js";
import mongoose from "mongoose";

// for typeChecking
interface CreatePostData {
  text?: string;
  imageUrl?: string;
}

// creating post
export const createPostService = async (
  userId: string,
  data: CreatePostData,
) => {
  const { text, imageUrl } = data;

  // checking text or image provided or not
  const hasText = boolean(text?.trim());
  const hasImageUrl = boolean(imageUrl?.trim());

  if (!hasImageUrl && !hasText) {
    throw new Error("Post must contain text or an image");
  }

  const post = await Post.create({
    user: userId,
    text: hasText ? text?.trim() : undefined,
    imageurl: hasImageUrl ? imageUrl?.trim() : undefined,
  });

  return post;
};

// createing comments on post
export const addCommentService = async (
  postId: string,
  userId: string,
  text: string,
) => {
  const post = await Post.findById(postId);

  if (!post) {
    throw new Error("Post not found");
  }

  post.comments.push({
    user: new mongoose.Types.ObjectId(userId),
    text,
    createdAt: new Date(),
  });

  await post.save();

  return post;
};
