import { Router } from "express";
import {
  createPost,
  addComment,
  toggleLike,
  getAllPosts,
  getComments,
} from "../controllers/post.controller.js";
import { authenticateUser } from "../middlewares/auth.middleware.js";
import upload from "../middlewares/upload.middleware.js";

const router = Router();

// Create a new post
router.post("/", authenticateUser, upload.single("image"), createPost);
router.post("/:postId/comments", authenticateUser, addComment);
router.post("/:postId/like", authenticateUser, toggleLike);
router.get("/", authenticateUser, getAllPosts);
router.get("/:postId/comments", authenticateUser, getComments);

export default router;