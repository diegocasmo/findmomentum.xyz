import { z } from "zod";

export const OTP_LENGTH = 6;

export const signInSchema = z.object({
  email: z
    .string()
    .email("Invalid email address")
    .transform((v) => v.trim()),
  otp: z.string().optional(),
});

export type SignInSchema = z.infer<typeof signInSchema>;

export const OTP_INVALID_MESSAGE = `The code must be ${OTP_LENGTH} characters`;

// Codes are generated as lowercase hex and matched case-sensitively.
export const verifyOtpSchema = signInSchema.extend({
  otp: z
    .string()
    .trim()
    .toLowerCase()
    .regex(new RegExp(`^[0-9a-f]{${OTP_LENGTH}}$`), OTP_INVALID_MESSAGE),
});
