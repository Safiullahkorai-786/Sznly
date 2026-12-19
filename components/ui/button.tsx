"use client";

import * as React from "react"
import { cn } from "@/lib/utils"

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link"
  size?: "default" | "sm" | "lg" | "icon"
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>({
  className,
  variant = "default",
  size = "default",
  ...props
}) => {
  const variants = {
    default: "bg-plum text-white hover:bg-champagne hover:text-plum",
    destructive: "bg-red-600 text-white hover:bg-red-500",
    outline: "border border-plum text-plum hover:bg-plum hover:text-white",
    secondary: "bg-champagne text-plum hover:bg-plum hover:text-white",
    ghost: "hover:bg-accent hover:text-plum",
    link: "underline-offset-4 hover:underline",
  }

  const sizes = {
    default: "py-3 px-6 text-lg",
    sm: "py-2 px-4 text-sm",
    lg: "py-4 px-8 text-xl",
    icon: "p-0",
  }

  return (
    <button
      className={cn(
        "inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        variants[variant],
        sizes[size],
        "disabled:opacity-50 disabled:pointer-events-none",
        className
      )}
      {...props}
    />
  )
})

Button.displayName = "Button"