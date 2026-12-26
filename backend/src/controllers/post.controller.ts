import mongoose from "mongoose";
import {
  createPostService,
  addCommentService,
} from "../services/post.service.js";
import type { Request, Response } from "express";
import { z } from "zod";

// Zod schema for inputs
const createPostSchema = z
  .object({
    text: z.string().trim().max(2000).optional(),
    imageUrl: z.string().trim().url().optional(),
  })
  .refine((data) => Boolean(data.text || data.imageUrl), {
    message: "Post must contain text or an image",
  });

// Zod schema for inputs
const addCommentSchema = z.object({
  text: z.string().trim().min(1).max(500),
});

export const createPost = async (req: Request, res: Response) => {
  try {
    // validate request body
    const data = createPostSchema.parse(req.body);

    // fetch userID
    const userId = res.locals.userId as string;

    const post = await createPostService(userId, data);

    return res.status(201).json({
      success: true,
      message: "Post created successfully",
      data: post,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: error.issues,
      });
    }

    if (
      error instanceof Error &&
      error.message === "Post must contain text or an image"
    ) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Create post error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


export const addComment = async (req: Request, res: Response) => {
  try {
    // validate comment text
    const { text } = addCommentSchema.parse(req.body);

    // get postID
    const postId = req.params.postId;

    // Checking post ID type
    if (typeof postId !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid post ID",
      });
    }

    // validate mongoDB objectid
    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid post ID",
      });
    }

    // Get userID
    const userId = res.locals.userId as string;

    const post = await addCommentService(postId, userId, text);

    return res.status(201).json({
      success: true,
      message: "Comment added successfully",
      data: post,
    });

  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: error.issues,
      });
    }

    if (error instanceof Error && error.message === "Post not found") {
      return res.status(404).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Add comment error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
