import { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import { ImagePlus, X } from "lucide-react";
import type { CreatePostPayload } from "../types";
import "./CreatePostModal.css";

interface CreatePostModalProps {
  open: boolean;
  isSubmitting: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (payload: CreatePostPayload) => Promise<void>;
}

export function CreatePostModal({
  open,
  isSubmitting,
  error,
  onClose,
  onSubmit,
}: CreatePostModalProps) {
  const [text, setText] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (open) {
      setText("");
      setImageFile(null);
      setImagePreview(null);
      setValidationError(null);
      setTimeout(() => textareaRef.current?.focus(), 60);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  const handlePickImage = () => fileInputRef.current?.click();

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setValidationError("Please choose an image file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setValidationError("Image must be under 5 MB.");
      return;
    }
    setValidationError(null);
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleRemoveImage = () => {
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async () => {
    if (!text.trim() && !imageFile) {
      setValidationError("Add some text or an image to post.");
      return;
    }
    setValidationError(null);
    await onSubmit({ text: text.trim() || undefined, imageFile });
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-label="Create a post"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2>New post</h2>
          <button className="modal-close" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        {(validationError || error) && (
          <div className="alert alert-error">{validationError ?? error}</div>
        )}

        <textarea
          ref={textareaRef}
          className="modal-textarea"
          placeholder="What's happening on TaskPlanet?"
          rows={4}
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={isSubmitting}
        />

        {imagePreview && (
          <div className="modal-image-preview">
            <img src={imagePreview} alt="Upload preview" />
            <button
              className="modal-image-remove"
              onClick={handleRemoveImage}
              aria-label="Remove image"
            >
              <X size={16} />
            </button>
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          hidden
          onChange={handleFileChange}
        />

        <div className="modal-actions">
          <button
            className="modal-attach"
            onClick={handlePickImage}
            disabled={isSubmitting}
          >
            <ImagePlus size={19} />
            <span>Add image</span>
          </button>
          <button
            className="btn btn-primary"
            onClick={handleSubmit}
            disabled={isSubmitting}
          >
            {isSubmitting ? <span className="spinner" /> : "Publish"}
          </button>
        </div>
      </div>
    </div>
  );
}
