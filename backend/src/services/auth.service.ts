import User from "../models/auth.model.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

// type checking
interface SingupData {
  username: string;
  password: string;
  email: string;
}

// type checking
interface LoginData {
  email: string;
  password: string;
}

// creating jwt token
const generateToken = (userId: string): string => {
  const secret = process.env.JWT_SECRET;

  // checking secret key
  if (!secret) {
    throw new Error("JWT_SECRET is missing in env");
  }

  return jwt.sign({ userId }, secret, { expiresIn: "1d" });
};

// creating account
export const singupService = async (data: SingupData) => {
  // Destructuring data
  const { username, email, password } = data;

  // checking existing user
  const existUser = await User.findOne({ email });
  if (existUser) {
    throw new Error("Email already registered");
  }

  // converting to hashed password
  const hashedPassword = await bcrypt.hash(password, 12);

  // creating new user
  const user = await User.create({
    username,
    email,
    password: hashedPassword,
  });

  const token = generateToken(user._id.toString());

  return {
    user: {
      id: user._id,
      username: user.username,
      email: user.email,
    },
    token,
  };
};

// login
export const loginService = async (data: LoginData) => {
  // Destructuring data
  const { email, password } = data;
  // fetch user for database
  const user = await User.findOne({ email }).select("+password");

  if (!user) {
    throw new Error("Invalid email or password");
  }
  // checking password
  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    throw new Error("Invalid email or password");
  }

  const token = generateToken(user._id.toString());

  return {
    user: {
      id: user._id,
      username: user.username,
      email: user.email,
    },
    token,
  };
};
