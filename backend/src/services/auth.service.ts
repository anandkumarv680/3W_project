import User from "../models/auth.model.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { sendOtpMail } from "../config/mail.js";
import { generateOTP, hashOTP } from "../utils/generateOTP.js";
import { AppError } from "../utils/AppError.js";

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

export const OTP_TTL_SECONDS = 600;
const RESEND_WAIT_MS = 60 * 1000;
const MAX_ATTEMPTS = 5;

const canSend = (sentAt?: Date): boolean =>
  !sentAt || Date.now() - sentAt.getTime() >= RESEND_WAIT_MS;

// create a new OTP, save its hash and email it
const sendOtp = async (userId: string, email: string): Promise<void> => {
  const otp = generateOTP();

  await User.findByIdAndUpdate(userId, {
    otpHash: hashOTP(otp),
    otpExpiresAt: new Date(Date.now() + OTP_TTL_SECONDS * 1000),
    otpSentAt: new Date(),
    otpAttempts: 0,
  });

  try {
    await sendOtpMail(email, otp);
  } catch (error) {
    console.error("OTP mail failed:", error);
    await User.findByIdAndUpdate(userId, { $unset: { otpSentAt: 1 } });
    throw new AppError("Could not send the OTP email. Please try again.", 502);
  }
};

// creating account (no token until the email is verified)
export const singupService = async (data: SingupData) => {
  const { username, email, password } = data;

  let user = await User.findOne({ email }).select("+otpSentAt");

  if (user?.isVerified) {
    throw new AppError("Email already registered", 409);
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  if (user) {
    user.username = username;
    user.password = hashedPassword;
    await user.save();
  } else {
    user = await User.create({ username, email, password: hashedPassword });
  }

  if (canSend(user.otpSentAt)) {
    await sendOtp(user._id.toString(), email);
  }

  return { email };
};

export const verifyOtpService = async (email: string, otp: string) => {
  // count the attempt first, so parallel guesses cannot skip the limit
  const user = await User.findOneAndUpdate(
    { email, isVerified: { $ne: true }, otpAttempts: { $lt: MAX_ATTEMPTS } },
    { $inc: { otpAttempts: 1 } },
    { returnDocument: "after" },
  ).select("+otpHash +otpExpiresAt");

  if (
    !user?.otpHash ||
    !user.otpExpiresAt ||
    user.otpExpiresAt.getTime() < Date.now() ||
    user.otpHash !== hashOTP(otp)
  ) {
    throw new AppError("Invalid or expired code. Request a new one if needed.", 400);
  }

  await User.findByIdAndUpdate(user._id, {
    isVerified: true,
    $unset: { otpHash: 1, otpExpiresAt: 1, otpSentAt: 1 },
  });
};

export const resendOtpService = async (email: string) => {
  const user = await User.findOne({ email }).select("+otpSentAt");

  if (!user || user.isVerified) {
    throw new AppError("No pending verification for this email", 400);
  }

  if (!canSend(user.otpSentAt)) {
    throw new AppError("Please wait 60 seconds before resending", 429);
  }

  await sendOtp(user._id.toString(), email);
};

// login
export const loginService = async (data: LoginData) => {
  // Destructuring data
  const { email, password } = data;
  // fetch user for database
  const user = await User.findOne({ email }).select("+password +otpSentAt");

  if (!user) {
    throw new AppError("Invalid email or password", 401);
  }
  // checking password
  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    throw new AppError("Invalid email or password", 401);
  }

  if (!user.isVerified) {
    if (canSend(user.otpSentAt)) {
      await sendOtp(user._id.toString(), email);
    }
    throw new AppError("Please verify your email first", 403);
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