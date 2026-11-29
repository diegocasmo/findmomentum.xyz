"use client"

import * as React from "react"
import { OTPInput, OTPInputContext } from "input-otp"

import { cn } from "@/lib/utils"

function InputOTP({
  className,
  containerClassName,
  ...props
}: React.ComponentProps<typeof OTPInput>) {
  return (
    <OTPInput
      containerClassName={cn(
        "group flex w-full max-w-72 items-center has-disabled:opacity-50",
        containerClassName
      )}
      // Forced colors would repaint the real input's transparent text on top
      // of the cells.
      className={cn(
        "forced-color-adjust-none disabled:cursor-not-allowed",
        className
      )}
      {...props}
    />
  )
}

// The real <input> already exposes the value to assistive tech, so the visual
// cells are hidden to keep screen readers from reading the code twice.
function InputOTPGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      aria-hidden
      className={cn("grid w-full auto-cols-fr grid-flow-col gap-1.5", className)}
      {...props}
    />
  )
}

function InputOTPSlot({
  index,
  className,
  ...props
}: React.ComponentProps<"div"> & { index: number }) {
  const { char, hasFakeCaret, isActive } =
    React.useContext(OTPInputContext).slots[index]

  return (
    <div
      data-active={isActive}
      className={cn(
        // The transparent outline only paints in forced-colors mode, where
        // the box-shadow focus ring is dropped.
        "relative flex h-11 items-center justify-center rounded-md border border-input text-lg font-medium shadow-sm outline-transparent transition-colors",
        "group-has-[[aria-invalid=true]]:border-destructive",
        "data-[active=true]:ring-1 data-[active=true]:ring-ring data-[active=true]:outline-2",
        className
      )}
      {...props}
    >
      {char}
      {hasFakeCaret && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="h-5 w-px animate-pulse bg-foreground forced-color-adjust-none motion-reduce:animate-none forced-colors:bg-[CanvasText]" />
        </div>
      )}
    </div>
  )
}

export { InputOTP, InputOTPGroup, InputOTPSlot }
