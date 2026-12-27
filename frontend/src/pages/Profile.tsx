import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { fetchMyPosts } from "../services/postService";
import { PostCard } from "../components/PostCard";
import { CommentSection } from "../components/CommentSection";
import { toggleLike } from "../services/likeService";
import type { Post } from "../types";
import { avatarGradient } from "../utils/format";
import "./Profile.css";

export function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [activePost, setActivePost] = useState<Post | null>(null);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    setIsLoading(true);
    setLoadError(null);
    fetchMyPosts()
      .then((data) => {
        if (!cancelled) setPosts(data);
      })
      .catch(() => {
        if (!cancelled) setLoadError("Could not load your posts.");
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [user]);

  if (!user) return null;

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const handleToggleLike = async (target: Post) => {
    const wasLiked = target.likedByMe;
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

  return (
    <div className="profile-page">
      <div className="profile-container">
        <section className="profile-card">
          <div
            className="profile-avatar"
            style={{ background: avatarGradient(user.username) }}
          >
            {user.avatarUrl ? (
              <img src={user.avatarUrl} alt={user.username} />
            ) : (
              <span>{user.username.charAt(0).toUpperCase()}</span>
            )}
          </div>
          <h1 className="profile-username">{user.username}</h1>
          <p className="profile-email">{user.email}</p>
          <span className="profile-count">
            {isLoading
              ? "…"
              : `${posts.length} ${posts.length === 1 ? "post" : "posts"}`}
          </span>
          <button
            className="btn btn-outline profile-logout"
            onClick={handleLogout}
          >
            <LogOut size={17} />
            Log out
          </button>
        </section>

        <section className="profile-posts">
          <h2 className="profile-section-title">Your posts</h2>

          {isLoading && (
            <div className="feed-loader">
              <div className="spinner spinner-lg" />
            </div>
          )}

          {!isLoading && loadError && (
            <div className="alert alert-error">{loadError}</div>
          )}

          {!isLoading && !loadError && posts.length === 0 && (
            <p className="profile-empty">
              You haven&apos;t posted anything yet.
            </p>
          )}

          {!isLoading && !loadError && posts.length > 0 && (
            <div className="profile-post-list">
              {posts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  onToggleLike={handleToggleLike}
                  onOpenComments={setActivePost}
                />
              ))}
            </div>
          )}
        </section>
      </div>

      {activePost && (
        <CommentSection
          post={activePost}
          onClose={() => setActivePost(null)}
          onCommentAdded={(postId) => {
            setPosts((prev) =>
              prev.map((p) =>
                p.id === postId
                  ? { ...p, commentCount: p.commentCount + 1 }
                  : p,
              ),
            );
            setActivePost((p) =>
              p ? { ...p, commentCount: p.commentCount + 1 } : p,
            );
          }}
        />
      )}
    </div>
  );
}
