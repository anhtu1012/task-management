import { z } from "zod";

// Step 1: Request OTP - Send to email
export const ForgotPasswordRequestSchema = z.object({
  email: z.string().email("Invalid email address"),
});

export type ForgotPasswordRequest = z.infer<typeof ForgotPasswordRequestSchema>;

// Step 2: Reset password with OTP
export const ResetPasswordRequestSchema = z.object({
  email: z.string().email("Invalid email address"),
  otp: z.string().min(6, "OTP must be at least 6 characters"),
  newPassword: z.string().min(6, "Password must be at least 6 characters"),
});

export type ResetPasswordRequest = z.infer<typeof ResetPasswordRequestSchema>;
