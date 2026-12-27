import { createHash, randomInt } from "node:crypto";

export const generateOTP = (): string => randomInt(100000, 1000000).toString();

export const hashOTP = (otp: string): string =>
  createHash("sha256").update(otp + process.env.JWT_SECRET).digest("hex");
