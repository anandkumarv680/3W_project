
import Post from "../models/post.model.js";
import mongoose from "mongoose";

// for typeChecking
interface CreatePostData {
  text?: string;
  imageUrl?: string;
  imageFileId?: string;
}

// creating post
export const createPostService = async (
  userId: string,
  data: CreatePostData
) => {
  const { text, imageUrl, imageFileId } = data;

  const hasText = Boolean(text?.trim());
  const hasImage = Boolean(imageUrl?.trim());

  if (!hasText && !hasImage) {
    throw new Error("Post must contain text or an image");
  }

  const post = await Post.create({
    user: userId,
    text: hasText ? text?.trim() : undefined,
    imageUrl: hasImage ? imageUrl : undefined,
    imageFileId: hasImage ? imageFileId : undefined,
  });

  return post;
};

// creating comments on post
export const addCommentService = async (
  postId: string,
  userId: string,
  text: string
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

// toggleLike
export const toggleLikeService = async (
  postId: string,
  userId: string
) => {
  const post = await Post.findById(postId);

  if (!post) {
    throw new Error("Post not found");
  }

  // checking post is already liked
  const alreadyLiked = post.likes.some(
    (id) => id.toString() === userId
  );

  if (alreadyLiked) {
    // unlike the post
    await Post.findByIdAndUpdate(postId, {
      $pull: { likes: userId },
    });
  } else {
    // like the post
    await Post.findByIdAndUpdate(postId, {
      $addToSet: { likes: userId },
    });
  }

  // updated post
  const updatedPost = await Post.findById(postId);

  return {
    post: updatedPost,
    liked: !alreadyLiked,
  };
};

// get all posts with pagination
export const getAllPostsService = async (
  page: number,
  limit: number
) => {
  const skip = (page - 1) * limit;

  const [posts, totalPosts] = await Promise.all([
    Post.find()
      .populate("user", "username")
      .populate("likes", "username")
      .populate("comments.user", "username")
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Post.countDocuments(),
  ]);

  // calculate likes and comments count
  const formattedPosts = posts.map((post) => ({
    ...post,
    likesCount: post.likes.length,
    commentsCount: post.comments.length,
  }));

  return {
    posts: formattedPosts,
    pagination: {
      currentPage: page,
      limit,
      totalPosts,
      hasMore: skip + posts.length < totalPosts,
    },
  };
};