import mongoose, { Schema, Types, type Document } from "mongoose";
import { string } from "zod";

export interface Icomment {
  user: Types.ObjectId;
  text: string;
  createdAt: Date;
}

export interface Ipost extends Document {
  // doubt
  user: Types.ObjectId;
  text?: string;
  imageUrl?: string;
  imageFileId?: string;
  likes: Types.ObjectId[];
  comments: Icomment[];
}

// comment schema
const commentSchema = new Schema<Icomment>({
  user: {
    type: Schema.Types.ObjectId,
    ref: "User", // doubt
    required: true,
  },
  text: {
    type: String,
    required: true,
    trim: true,
    maxLength: 500,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// post schema
const postSchema = new Schema<Ipost>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    text: {
      type: string,
      trim: true,
      maxlength: 2000,
    },
    imageUrl: {
      type: String,
      trim: true,
      maxlength: 200,
    },
    imageFileId: {
    type: String,
},
    likes: [{ type: Schema.Types.ObjectId, ref: "User" }],
    comments: { type: [commentSchema], default: [] },
  },
  {
    timestamps: true,
  },
);

// feed new post on top
postSchema.index({ createdAt: -1 });

const Post = mongoose.model("Post", postSchema);

export default Post;
