import { useCallback, useEffect, useState } from "react";
import type { Post } from "../types";
import { useAuth } from "../context/AuthContext";
import { fetchFeed, createPost } from "../services/postService";
import { toggleLike } from "../services/likeService";
import { PostCard } from "../components/PostCard";
import { CreatePostModal } from "../components/CreatePostModal";
import { CommentSection } from "../components/CommentSection";
import { Plus } from "lucide-react";
import "./SocialFeed.css";

export function SocialFeed() {
  const { user } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [isSubmittingPost, setIsSubmittingPost] = useState(false);
  const [composerError, setComposerError] = useState<string | null>(null);
  const [activeCommentPost, setActiveCommentPost] = useState<Post | null>(null);

  const loadFeed = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const data = await fetchFeed();
      setPosts(data);
    } catch {
      setLoadError("Could not load the feed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFeed();
  }, [loadFeed]);

  const handleToggleLike = async (target: Post) => {
    const wasLiked = target.likedByMe;
    // Optimistic update, rollback on failure.
    setPosts((prev) =>
      prev.map((p) =>
        p.id === target.id
          ? {
              ...p,
              likedByMe: !wasLiked,
              likeCount: p.likeCount + (wasLiked ? -1 : 1),
            }
          : p,
      ),
    );
    try {
      const result = await toggleLike(target.id);
      setPosts((prev) =>
        prev.map((p) =>
          p.id === target.id
            ? {
                ...p,
                likeCount: result.likeCount ?? p.likeCount,
                likedByMe: result.likedByMe ?? !wasLiked,
              }
            : p,
        ),
      );
    } catch {
      setPosts((prev) =>
        prev.map((p) =>
          p.id === target.id
            ? { ...p, likedByMe: wasLiked, likeCount: target.likeCount }
            : p,
        ),
      );
    }
  };

  const handlePublish = async (payload: {
    text?: string;
    imageFile?: File | null;
  }) => {
    setIsSubmittingPost(true);
    setComposerError(null);
    try {
      const created = await createPost(payload);
      setPosts((prev) => [created, ...prev]);
      setIsComposerOpen(false);
    } catch (error) {
      setComposerError(
        error instanceof Error && error.message
          ? error.message
          : "Could not publish your post.",
      );
    } finally {
      setIsSubmittingPost(false);
    }
  };

  const handleCommentAdded = (postId: string) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId ? { ...p, commentCount: p.commentCount + 1 } : p,
      ),
    );
    setActiveCommentPost((prev) =>
      prev && prev.id === postId
        ? { ...prev, commentCount: prev.commentCount + 1 }
        : prev,
    );
  };

  return (
    <div className="feed-page">
      <div className="feed-container">
        {isLoading && (
          <div className="feed-loader">
            <div className="spinner spinner-lg" />
          </div>
        )}

        {!isLoading && loadError && (
          <div className="feed-state">
            <div className="alert alert-error">{loadError}</div>
            <button className="btn btn-primary" onClick={loadFeed}>
              Retry
            </button>
          </div>
        )}

        {!isLoading && !loadError && posts.length === 0 && (
          <div className="feed-state">
            <h2>Welcome{user ? `, ${user.username}` : ""}</h2>
            <p>No posts yet. Be the first to share something.</p>
            <button
              className="btn btn-primary"
              onClick={() => setIsComposerOpen(true)}
            >
              Create your first post
            </button>
          </div>
        )}

        {!isLoading && !loadError && posts.length > 0 && (
          <div className="feed-list">
            {posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onToggleLike={handleToggleLike}
                onOpenComments={setActiveCommentPost}
              />
            ))}
          </div>
        )}
      </div>

      <button
        className="feed-fab"
        onClick={() => setIsComposerOpen(true)}
        aria-label="Create post"
      >
        <Plus size={26} strokeWidth={2.5} />
      </button>

      <CreatePostModal
        open={isComposerOpen}
        isSubmitting={isSubmittingPost}
        error={composerError}
        onClose={() => setIsComposerOpen(false)}
        onSubmit={handlePublish}
      />

      {activeCommentPost && (
        <CommentSection
          post={activeCommentPost}
          onClose={() => setActiveCommentPost(null)}
          onCommentAdded={handleCommentAdded}
        />
      )}
    </div>
  );
}
