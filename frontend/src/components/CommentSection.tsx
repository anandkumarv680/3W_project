import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Loader2, X } from "lucide-react";
import type { Comment, Post } from "../types";
import { avatarGradient, formatTimeAgo } from "../utils/format";
import { fetchComments, addComment } from "../services/commentService";
import "./CommentSection.css";

interface CommentSectionProps {
  post: Post;
  onClose: () => void;
  onCommentAdded: (postId: string) => void;
}

export function CommentSection({
  post,
  onClose,
  onCommentAdded,
}: CommentSectionProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setLoadError(null);
    fetchComments(post.id)
      .then((data) => {
        if (!cancelled) setComments(data);
      })
      .catch(() => {
        if (!cancelled) setLoadError("Could not load comments.");
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [post.id]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [comments.length]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text || isSubmitting) return;

    // Optimistic comment with rollback on failure.
    const optimistic: Comment = {
      id: `optimistic-${Date.now()}`,
      text,
      createdAt: new Date().toISOString(),
      author: { username: "You" },
    };
    setComments((prev) => [...prev, optimistic]);
    setDraft("");
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const saved = await addComment(post.id, text);
      setComments((prev) =>
        prev.map((c) => (c.id === optimistic.id ? saved : c)),
      );
      onCommentAdded(post.id);
    } catch {
      setComments((prev) => prev.filter((c) => c.id !== optimistic.id));
      setDraft(text);
      setSubmitError("Could not add your comment. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="comments-card"
        role="dialog"
        aria-modal="true"
        aria-label={`Comments for ${post.author.username}'s post`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2>Comments ({post.commentCount})</h2>
          <button className="modal-close" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        <p className="comments-context">{post.text || "Post image"}</p>

        <div className="comments-list" ref={listRef}>
          {isLoading && (
            <div className="comments-loading">
              <Loader2 size={22} className="spin" />
            </div>
          )}

          {!isLoading && loadError && (
            <div className="alert alert-error">{loadError}</div>
          )}

          {!isLoading && !loadError && comments.length === 0 && (
            <p className="comments-empty">
              No comments yet. Start the conversation.
            </p>
          )}

          {!isLoading &&
            !loadError &&
            comments.map((comment) => (
              <div key={comment.id} className="comment">
                <div
                  className="comment-avatar"
                  style={{
                    background: avatarGradient(comment.author.username),
                  }}
                >
                  <span>{comment.author.username.charAt(0).toUpperCase()}</span>
                </div>
                <div className="comment-body">
                  <div className="comment-head">
                    <span className="comment-username">
                      {comment.author.username}
                    </span>
                    <span className="comment-time">
                      {formatTimeAgo(comment.createdAt)}
                    </span>
                  </div>
                  <p className="comment-text">{comment.text}</p>
                </div>
              </div>
            ))}
        </div>

        {submitError && <div className="alert alert-error">{submitError}</div>}

        <form className="comment-form" onSubmit={handleSubmit}>
          <input
            className="comment-input"
            type="text"
            placeholder="Add a comment..."
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            maxLength={500}
          />
          <button
            type="submit"
            className="btn btn-primary comment-send"
            disabled={!draft.trim() || isSubmitting}
          >
            {isSubmitting ? <span className="spinner" /> : "Post"}
          </button>
        </form>
      </div>
    </div>
  );
}
