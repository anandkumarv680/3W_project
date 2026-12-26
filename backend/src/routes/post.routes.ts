import { Router } from "express";
import { createPost, addComment } from "../controllers/post.controller.js";
import { authenticateUser } from "../middlewares/auth.middleware.js";

const router = Router();

// Create a new post
router.post("/", authenticateUser, createPost);


router.post("/:postId/comments", authenticateUser, addComment);

export default router;
