export interface User {
  id: string;
  username: string;
  email: string;
  avatarUrl?: string;
}

export interface PostAuthor {
  id?: string;
  _id?: string;
  username: string;
  avatarUrl?: string;
}

export interface Post {
  id: string;
  text: string;
  imageUrl?: string | null;
  createdAt: string;
  author: PostAuthor;
  likeCount: number;
  commentCount: number;
  likedByMe: boolean;
}

export interface Comment {
  id: string;
  text: string;
  createdAt: string;
  author: PostAuthor;
}

export interface SignupPayload {
  username: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface AuthSession {
  token: string;
  user: User;
}

export interface CreatePostPayload {
  text?: string;
  imageFile?: File | null;
}

/** Generic wrapper so services can report backend messages cleanly. */
export class ApiError extends Error {
  public readonly status?: number;
  public readonly field?: string;

  constructor(message: string, status?: number, field?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.field = field;
  }
}
