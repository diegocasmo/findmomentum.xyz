import { describe, expect, it } from "vitest";
import {
  OTP_INVALID_MESSAGE,
  OTP_LENGTH,
  verifyOtpSchema,
} from "./sign-in-schema";

const email = "user@example.com";

describe("verifyOtpSchema", () => {
  it("lowercases and trims the code so it matches the stored token", () => {
    const result = verifyOtpSchema.parse({ email, otp: " A3F9C1 " });

    expect(result.otp).toBe("a3f9c1");
  });

  it("rejects codes that are not exactly OTP_LENGTH hex characters", () => {
    const invalidCodes = [
      "",
      "a".repeat(OTP_LENGTH - 1),
      "a".repeat(OTP_LENGTH + 1),
      "zzzzzz",
    ];

    invalidCodes.forEach((otp) => {
      const result = verifyOtpSchema.safeParse({ email, otp });

      expect(result.error?.issues.map((issue) => issue.message)).toEqual([
        OTP_INVALID_MESSAGE,
      ]);
    });
  });
});
