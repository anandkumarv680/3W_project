import type { Request, Response } from "express";
import { z } from "zod";

import {
  singupService,
  loginService,
  verifyOtpService,
  resendOtpService,
  OTP_TTL_SECONDS,
} from "../services/auth.service.js";
import { AppError } from "../utils/AppError.js";

// zod for  validating signup inputs
const signupSchema = z.object({
  username: z.string().trim().min(3).max(30),
  password: z.string().min(8),
  email: z
    .string()
    .trim()
    .email()
    .transform((value) => value.toLowerCase()),
});

// zod for validating login inputs
const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .email()
    .transform((value) => value.toLowerCase()),
  password: z.string().min(8),
});

const emailSchema = z.object({ email: loginSchema.shape.email });

const verifySchema = emailSchema.extend({
  otp: z.string().regex(/^\d{6}$/, "OTP must be 6 digits"),
});

const handleError = (res: Response, error: unknown) => {
  if (error instanceof z.ZodError) {
    return res.status(400).json({
      success: false,
      message: error.issues[0]?.message ?? "Validation failed",
      errors: error.issues,
    });
  }
  if (error instanceof AppError) {
    return res.status(error.status).json({ success: false, message: error.message });
  }
  console.error("Auth error:", error);
  return res.status(500).json({ success: false, message: "Internal server error" });
};

export const signup = async (req: Request, res: Response) => {
  try {
    const data = await singupService(signupSchema.parse(req.body));
    return res.status(201).json({ success: true, message: "OTP sent to your email", data });
  } catch (error) {
    return handleError(res, error);
  }
};

export const verifyOtp = async (req: Request, res: Response) => {
  try {
    const { email, otp } = verifySchema.parse(req.body);
    await verifyOtpService(email, otp);
    return res.status(200).json({ success: true, message: "Email verified" });
  } catch (error) {
    return handleError(res, error);
  }
};

export const resendOtp = async (req: Request, res: Response) => {
  try {
    await resendOtpService(emailSchema.parse(req.body).email);
    return res.status(200).json({ success: true, message: "OTP sent", expiresIn: OTP_TTL_SECONDS });
  } catch (error) {
    return handleError(res, error);
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const data = await loginService(loginSchema.parse(req.body));
    return res.status(200).json({ success: true, message: "Login successful", data });
  } catch (error) {
    return handleError(res, error);
  }
};