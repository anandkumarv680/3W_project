import type { Request, Response } from "express";
import { z } from "zod";

import { singupService, loginService } from "../services/auth.service.js";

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

// singup controller
export const signup = async (req: Request, res: Response) => {
  try {
    const data = signupSchema.parse(req.body);

    const result = await singupService(data);

    return res.status(201).json({
      success: true,
      message: "Account created successfully",
      data: result,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: error.issues,
      });
    }
    if (error instanceof Error) {
      return res.status(409).json({
        success: false,
        message: error.message,
      });
    }
  }
  return res.status(500).json({
    success: false,
    message: "Internal server error",
  });
};

// login controller
export const login = async (req: Request, res: Response) => {
  try {
    const data = loginSchema.parse(req.body);

    const result = await loginService(data);

    return res.status(200).json({
      success: true,
      message: "login successfully",
      data: result,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: error.issues,
      });
    }
    if (
      error instanceof Error &&
      error.message === "Invalid email or password"
    ) {
      return res.status(401).json({
        success: false,
        message: error.message,
      });
    }
  }
  return res.status(500).json({
    success: false,
    message: "Internal server error",
  });
};
