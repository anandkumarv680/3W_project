import mongoose from "mongoose";
import {
  createPostService,
  addCommentService,
  toggleLikeService,
  getAllPostsService,
  getCommentsService,
} from "../services/post.service.js";
import type { Request, Response } from "express";
import { z } from "zod";
import { uploadImageService } from "../services/image.service.js";

import imagekit from "../config/imagekit.js";

// Zod schema for inputs
const addCommentSchema = z.object({
    text: z.string().trim().min(1).max(500),
});

export const createPost = async (req: Request, res: Response) => {
  let uploadedFileId: string | undefined;

  try {
    const textSchema = z.object({
      text: z.string().trim().max(2000).optional(),
    });

    const { text } = textSchema.parse(req.body);

    const hasText = Boolean(text);
    const hasImage = Boolean(req.file);

    if (!hasText && !hasImage) {
      return res.status(400).json({
        success: false,
        message: "Post must contain text or an image",
      });
    }

    const userId = res.locals.userId as string;

    let imageData: {
      imageUrl?: string;
      imageFileId?: string;
    } = {};

    if (req.file) {
      const uploadedImage = await uploadImageService(req.file);

      imageData = {
        imageUrl: uploadedImage.imageUrl,
        imageFileId: uploadedImage.fileId,
      };

      uploadedFileId = uploadedImage.fileId;
    }

    const post = await createPostService(userId, {
      text,
      ...imageData,
    });

    return res.status(201).json({
      success: true,
      message: "Post created successfully",
      data: post,
    });
  } catch (error) {
    // Remove uploaded image if post creation fails
    if (uploadedFileId) {
      try {
        await imagekit.files.delete(uploadedFileId);
      } catch (deleteError) {
        console.error("Image cleanup failed:", deleteError);
      }
    }

    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: error.issues,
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

export const toggleLike = async (req: Request, res: Response) => {
  try {
    const postId = req.params.postId;

    if (
      typeof postId !== "string" ||
      !mongoose.Types.ObjectId.isValid(postId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid post ID",
      });
    }

    const userId = res.locals.userId as string;

    const result = await toggleLikeService(postId, userId);

    return res.status(200).json({
      success: true,
      message: result.likedByMe
        ? "Post liked successfully"
        : "Post unliked successfully",
      data: result,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "Post not found") {
      return res.status(404).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Toggle like error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// fetch all posts
export const getAllPosts = async (req: Request, res: Response) => {
  try {
    // Get page and limit
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;

    // Validate pagination values
    if (
      !Number.isInteger(page) ||
      !Number.isInteger(limit) ||
      page < 1 ||
      limit < 1 ||
      limit > 50
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid pagination parameters",
      });
    }

    const result = await getAllPostsService(
      page,
      limit,
      res.locals.userId as string,
      req.query.mine === "true" ? (res.locals.userId as string) : undefined,
    );

    return res.status(200).json({
      success: true,
      message: "Posts fetched successfully",
      data: result,
    });
  } catch (error) {
    console.error("Get all posts error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const getComments = async (req: Request, res: Response) => {
  try {
    const postId = req.params.postId;

    if (typeof postId !== "string" || !mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({ success: false, message: "Invalid post ID" });
    }

    const data = await getCommentsService(postId);

    return res.status(200).json({ success: true, data });
  } catch (error) {
    if (error instanceof Error && error.message === "Post not found") {
      return res.status(404).json({ success: false, message: error.message });
    }
    console.error("Get comments error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};