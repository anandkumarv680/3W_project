
import Post from "../models/post.model.js";
import mongoose from "mongoose";

// shape a post exactly as the frontend expects it
const formatPost = (post: any, viewerId: string) => ({
  id: String(post._id),
  text: post.text ?? "",
  imageUrl: post.imageUrl ?? null,
  createdAt: post.createdAt,
  author: { id: String(post.user?._id), username: post.user?.username ?? "Unknown user" },
  likeCount: post.likes.length,
  commentCount: post.comments.length,
  likedByMe: post.likes.some((id: unknown) => String(id) === viewerId),
});

const formatComment = (comment: any) => ({
  id: String(comment._id),
  text: comment.text,
  createdAt: comment.createdAt,
  author: { id: String(comment.user?._id), username: comment.user?.username ?? "Unknown user" },
});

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

  await post.populate("user", "username");

  return formatPost(post.toObject(), userId);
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
  await post.populate("comments.user", "username");

  return formatComment(post.comments.at(-1));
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

  const updatedPost = await Post.findById(postId);

  return {
    likeCount: updatedPost?.likes.length ?? 0,
    likedByMe: !alreadyLiked,
  };
};

export const getCommentsService = async (postId: string) => {
  const post = await Post.findById(postId).populate("comments.user", "username");

  if (!post) {
    throw new Error("Post not found");
  }

  return post.comments.map(formatComment);
};

// get posts with pagination (all, or one author's)
export const getAllPostsService = async (
  page: number,
  limit: number,
  viewerId: string,
  authorId?: string
) => {
  const skip = (page - 1) * limit;
  const filter = authorId ? { user: authorId } : {};

  const [posts, totalPosts] = await Promise.all([
    Post.find(filter)
      .populate("user", "username")
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Post.countDocuments(filter),
  ]);

  return {
    posts: posts.map((post) => formatPost(post, viewerId)),
    pagination: {
      currentPage: page,
      limit,
      totalPosts,
      hasMore: skip + posts.length < totalPosts,
    },
  };
};