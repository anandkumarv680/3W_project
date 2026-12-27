import { useState } from "react";
import { Heart, MessageCircle } from "lucide-react";
import type { Post } from "../types";
import { avatarGradient, formatTimeAgo } from "../utils/format";
import "./PostCard.css";

interface PostCardProps {
  post: Post;
  onToggleLike: (post: Post) => Promise<void>;
  onOpenComments: (post: Post) => void;
}

export function PostCard({
  post,
  onToggleLike,
  onOpenComments,
}: PostCardProps) {
  const [isLiking, setIsLiking] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  const initial = post.author.username.charAt(0).toUpperCase();

  const handleLike = async () => {
    if (isLiking) return;
    setIsLiking(true);
    try {
      await onToggleLike(post);
    } finally {
      setIsLiking(false);
    }
  };

  return (
    <article className="post-card">
      <div className="post-header">
        <div
          className="post-avatar"
          style={{ background: avatarGradient(post.author.username) }}
        >
          {post.author.avatarUrl ? (
            <img src={post.author.avatarUrl} alt={post.author.username} />
          ) : (
            <span>{initial}</span>
          )}
        </div>
        <div className="post-meta">
          <span className="post-username">{post.author.username}</span>
          <span className="post-time">{formatTimeAgo(post.createdAt)}</span>
        </div>
      </div>

      {post.text && <p className="post-text">{post.text}</p>}

      {post.imageUrl && !imageFailed && (
        <div className="post-image">
          <img
            src={post.imageUrl}
            alt="Post attachment"
            loading="lazy"
            onError={() => setImageFailed(true)}
          />
        </div>
      )}

      <div className="post-actions">
        <button
          className={`post-action like${post.likedByMe ? " liked" : ""}`}
          onClick={handleLike}
          disabled={isLiking}
          aria-pressed={post.likedByMe}
          aria-label={post.likedByMe ? "Unlike post" : "Like post"}
        >
          <Heart size={19} fill={post.likedByMe ? "currentColor" : "none"} />
          <span>{post.likeCount}</span>
        </button>
        <button
          className="post-action"
          onClick={() => onOpenComments(post)}
          aria-label="View comments"
        >
          <MessageCircle size={19} />
          <span>{post.commentCount}</span>
        </button>
      </div>
    </article>
  );
}
