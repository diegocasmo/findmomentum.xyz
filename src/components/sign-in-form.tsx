"use client";

import { useEffect, useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  OTP_LENGTH,
  signInSchema,
  verifyOtpSchema,
  type SignInSchema,
} from "@/app/schemas/sign-in-schema";
import { setFormErrors } from "@/lib/utils/form";
import { useRouter } from "next/navigation";
import { requestOtpAction } from "@/app/actions/request-otp-action";
import { verifyOtpAction } from "@/app/actions/verify-otp-action";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { Button } from "@/components/ui/button";
import { RootFormError } from "@/components/root-form-error";
import { Edit2 } from "lucide-react";

// Copying the whole email line would otherwise keep hex letters from the
// surrounding words, so a standalone code wins when there is one.
const standaloneOtp = new RegExp(`\\b[0-9a-f]{${OTP_LENGTH}}\\b`, "i");
function extractPastedOtp(text: string) {
  return text.match(standaloneOtp)?.[0] ?? text.replace(/[^0-9a-f]/gi, "");
}

export function SignInForm() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [step, setStep] = useState<"email" | "otp">("email");

  const form = useForm<SignInSchema>({
    resolver: zodResolver(step === "email" ? signInSchema : verifyOtpSchema),
    defaultValues: {
      email: "",
      otp: "",
    },
  });

  // Submitting the email step leaves the form in its submitted state, which
  // would re-validate the OTP on every keystroke. Resetting after the step
  // renders runs once handleSubmit has finished updating that state.
  useEffect(() => {
    if (step === "otp") {
      form.reset({ email: form.getValues("email"), otp: "" });
    }
  }, [step, form]);

  const onSubmit = form.handleSubmit((data) => {
    startTransition(async () => {
      try {
        if (step === "email") {
          const formData = new FormData();
          formData.set("email", data.email);
          const result = await requestOtpAction(formData);

          if (result.success) {
            setStep("otp");
          } else {
            setFormErrors(form.setError, result.errors);
          }
        } else {
          const formData = new FormData();
          formData.set("email", data.email);
          formData.set("otp", data.otp!);
          const result = await verifyOtpAction(formData);

          if (result.success) {
            router.push("/dashboard");
          } else {
            setFormErrors(form.setError, result.errors);
          }
        }
      } catch (error) {
        console.error("Sign in error:", error);
        form.setError("root", {
          type: "manual",
          message: "An unexpected error occurred. Please try again.",
        });
      }
    });
  });

  const handleBack = () => {
    setStep("email");
    form.setValue("otp", "");
  };

  return (
    <Form {...form}>
      <form onSubmit={onSubmit} className="space-y-4">
        {step === "otp" && (
          <div className="flex items-center justify-between mb-4">
            <span className="mr-2 text-sm text-muted-foreground">
              {form.getValues("email")}
            </span>

            <Button type="button" variant="outline" onClick={handleBack}>
              <Edit2 className="w-4 h-4" />
              Edit
            </Button>
          </div>
        )}

        {step === "email" && (
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input
                    type="email"
                    placeholder="Enter your email"
                    autoFocus
                    {...field}
                  />
                </FormControl>
                <FormDescription>
                  We&apos;ll send you a one-time password.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        {step === "otp" && (
          <FormField
            control={form.control}
            name="otp"
            render={({ field }) => (
              <FormItem>
                <FormLabel>One-Time Password</FormLabel>
                <FormControl>
                  <InputOTP
                    maxLength={OTP_LENGTH}
                    inputMode="text"
                    autoCapitalize="none"
                    autoCorrect="off"
                    pattern="^[0-9a-fA-F]*$"
                    pasteTransformer={extractPastedOtp}
                    // 1Password can't fill emailed codes, and its button sits past the last cell.
                    data-1p-ignore
                    autoFocus
                    {...field}
                    value={field.value ?? ""}
                    onChange={(value) => field.onChange(value.toLowerCase())}
                  >
                    <InputOTPGroup>
                      {Array.from({ length: OTP_LENGTH }, (_, index) => (
                        <InputOTPSlot key={index} index={index} />
                      ))}
                    </InputOTPGroup>
                  </InputOTP>
                </FormControl>
                <FormDescription>
                  Enter the {OTP_LENGTH}-character code sent to your email.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        <RootFormError message={form.formState.errors.root?.message} />

        <div className="flex justify-center">
          <Button type="submit" disabled={isPending}>
            {isPending
              ? "Submitting..."
              : step === "otp"
              ? "Verify OTP"
              : "Continue with email"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
