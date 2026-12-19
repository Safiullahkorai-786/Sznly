"use client";

import * as React from "react"
import { cn } from "@/lib/utils"

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  placeholder?: string
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>({
  className,
  ...props
}) => {
  return (
    <input
      className={cn(
        "bg-white rounded-lg border border-gray-200 rounded-md p-2.5 text-sm shadow-sm ring-1 focus:ring-2 focus:ring-primary transition-colors",
        "placeholder:text-muted-foreground disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
})

Input.displayName = "Input"